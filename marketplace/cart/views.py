from django.shortcuts import render, redirect, get_object_or_404
from django.views.decorators.http import require_POST
from django.contrib import messages
# Import your Product model (adjust app name 'store' if needed)
# from store.models import Product 
from .models import Cart, CartItem
from products.models import Product


def _get_cart(request):
    """
    Helper function to retrieve or initialize the cart dictionary in session.
    Structure: { 'product_id': {'quantity': int, 'price': str} }
    """
    return request.session.setdefault('cart', {})


def cart_detail(request):
    cart = request.session.get('cart', {})
    cart_items = []
    subtotal = 0.0

    product_ids = [str(k) for k in cart.keys()]
    products_map = {str(p.id): p for p in Product.objects.filter(id__in=product_ids)}

    for item_id, item_data in cart.items():
        try:
            key = str(item_id)
            product = products_map.get(key)

            if isinstance(item_data, dict):
                quantity = int(item_data.get('quantity', 1))
                price_from_session = item_data.get('price')
                raw_price = ( 
                    price_from_session if price_from_session not in (None, '', 0, '0', '0.00') 
                    else (product.price if product else 0)
                )
                price = float(raw_price or 0)
                name = item_data.get('name') or (product.name if product else 'Product')
                image_url = item_data.get('image_url') or (
                    product.image.url if product and getattr(product, 'image', None) else ''
                )
            else:
                quantity = int(item_data or 1)
                raw_price = product.price if product else 0
                name = product.name if product else 'Product'
                image_url = product.image.url if product and getattr(product, 'image', None) else ''

            price = float(raw_price or 0)
            item_total = round(quantity * price, 2)
            subtotal += item_total

            cart_items.append({
                'product_id': key,
                'name': name,
                'price': price,
                'quantity': quantity,
                'total_price': item_total,
                'image_url': image_url,
            })
        except (ValueError, TypeError):
            continue

    subtotal = round(subtotal, 2)
    shipping = 0.0 if (subtotal >= 50000 or subtotal == 0) else 10.0
    tax = round(subtotal * 0.08, 2)
    total = round(subtotal + shipping + tax, 2)

    context = {
        'cart': cart,
        'cart_items': cart_items,
        'cart_count': sum(i['quantity'] for i in cart_items),
        'subtotal': subtotal,
        'shipping': shipping,
        'tax': tax,
        'total': total,
    }
    return render(request, 'cart/cart_detail.html', context)

@require_POST
def cart_add(request, product_id):
    product = get_object_or_404(Product, id=product_id)
    cart = request.session.get('cart', {})
    pid = str(product.id)

    try:
        quantity = int(request.POST.get('quantity', 1))
    except (ValueError, TypeError):
        quantity = 1
    quantity = max(1, min(99, quantity))

    # Set override=True in the cart_detail Update form if you want it to replace
    # the quantity instead of adding to it.
    override = request.POST.get('override') in ('1', 'true', 'True', 'on')

    existing = cart.get(pid)
    if isinstance(existing, dict):
        current_qty = int(existing.get('quantity', 0))
    elif existing is not None:
        current_qty = int(existing)
    else:
        current_qty = 0

    new_qty = quantity if override else (current_qty + quantity)

    cart[pid] = {
        'quantity': max(1, min(99, new_qty)),
        'price': str(product.price),
        'name': product.name,
        'image_url': product.image.url if getattr(product, 'image', None) else '',
    }

    request.session['cart'] = cart
    request.session.modified = True
    messages.success(request, f"{product.name} updated in your cart.")
    return redirect('cart:cart_detail')

@require_POST
def cart_update(request, product_id):
    """
    Updates the quantity of an existing cart item.
    """
    cart = _get_cart(request)
    product_id = str(product_id)
    quantity = int(request.POST.get('quantity', 1))

    if product_id in cart:
        if quantity > 0:
            cart[product_id]['quantity'] = quantity
            messages.success(request, "Cart updated successfully.")
        else:
            del cart[product_id]
            messages.info(request, "Item removed from cart.")
            
        request.session.modified = True
    else:
        messages.error(request, "Item not found in cart.")

    return redirect('cart:cart_detail')


@require_POST
def cart_remove(request, product_id):
    """
    Removes a single item completely from the session cart.
    """
    cart = _get_cart(request)
    product_id = str(product_id)

    if product_id in cart:
        del cart[product_id]
        request.session.modified = True
        messages.success(request, "Item removed from your cart.")

    return redirect('cart:cart_detail')


@require_POST
def cart_clear(request):
    """
    Empties all items from the session cart.
    """
    if 'cart' in request.session:
        del request.session['cart']
        request.session.modified = True
        messages.success(request, "Your cart has been cleared.")
        
    return redirect('cart:cart_detail')