from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_http_methods
from accounts.decorators import customer_required
from cart.models import Cart
from products.models import Product
from .models import Order, OrderItem
from django.contrib import messages

@require_http_methods(["GET", "POST"])
def checkout(request):
    cart = request.session.get('cart', {})

    if not cart or not isinstance(cart, dict):
        messages.warning(request, "Your cart is empty.")
        return redirect('cart:cart_detail')

    checkout_items = []
    subtotal = 0.0

    for item_id, item_data in cart.items():
        try:
            price = float(item_data.get('price', 0))
            quantity = int(item_data.get('quantity', 1))
            item_total = price * quantity
            subtotal += item_total

            checkout_items.append({
                'product_id': item_id,
                'name': item_data.get('name', 'Product'),
                'price': price,
                'quantity': quantity,
                'total_price': item_total,
            })
        except (ValueError, TypeError):
            continue

    shipping = 0.0 if subtotal > 50 else 10.0
    tax = subtotal * 0.05
    total_price = subtotal + shipping + tax

    if request.method == 'POST':
        full_name = request.POST.get('full_name', '').strip()
        email = request.POST.get('email', '').strip()
        address = request.POST.get('address', '').strip()
        city = request.POST.get('city', '').strip()
        postal_code = request.POST.get('postal_code', '').strip()
        payment_method = request.POST.get('payment_method', 'card')

        if not all([full_name, email, address, city]):
            messages.error(request, "Please fill out all required fields.")
        else:
            # 1. Create Order Database Record
            order = Order.objects.create(
                user=request.user if request.user.is_authenticated else None,
                full_name=full_name,
                email=email,
                address=address,
                city=city,
                postal_code=postal_code,
                subtotal=subtotal,
                shipping_fee=shipping,
                tax=tax,
                total_price=total_price,
                payment_method=payment_method,
                payment_status='paid' if payment_method == 'card' else 'unpaid'
            )

            # 2. Create OrderItem Line Items
            for item in checkout_items:
                product_obj = Product.objects.filter(id=item['product_id']).first()
                OrderItem.objects.create(
                    order=order,
                    product=product_obj,
                    product_name=item['name'],
                    price=item['price'],
                    quantity=item['quantity']
                )

            # 3. Clear Session Cart
            del request.session['cart']
            request.session.modified = True

            messages.success(request, f"Order #{order.id} placed successfully!")
            return redirect('orders:order_detail', order_id=order.id)

    context = {
        'cart_items': checkout_items,
        'subtotal': subtotal,
        'shipping_fee': shipping,
        'tax': tax,
        'total_price': total_price,
    }

    return render(request, 'orders/checkout.html', context)


@login_required
@customer_required
def order_list(request):
    """
    Displays all past orders for the currently authenticated user.
    """
    # Get all orders associated with the logged-in user
    orders = Order.objects.filter(user=request.user).order_by('-created_at')
    
    return render(request, 'orders/order_list.html', {'orders': orders})


@login_required
@customer_required
def order_detail(request, order_id):
    """
    Displays specific details for a single order.
    """
    order = get_object_or_404(Order, id=order_id, user=request.user)
    return render(request, 'orders/order_detail.html', {'order': order})



def order_confirmation(request, order_id):
    order = get_object_or_404(Order, id=order_id)
    return render(request, 'orders/order_confirmation.html', {'order': order})