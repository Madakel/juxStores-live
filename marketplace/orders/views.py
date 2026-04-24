from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from accounts.decorators import customer_required
from cart.models import Cart
from .models import Order, OrderItem


@login_required
@customer_required
def checkout(request):
    cart = get_object_or_404(Cart, user=request.user)

    total= cart.total_price() 

    order = Order.objects.create(
        user=request.user,
        total_price=total,
        status='PENDING'
    )

    for item in cart.items.all():
        OrderItem.objects.create(
            order=order,
            product=item.product,
            store=item.product.store,
            quantity=item.quantity,
            price=item.product.price
        )

    cart.items.all().delete()

    return redirect('orders:order_detail', pk=order.id)


@login_required
@customer_required
def order_list(request):
    orders = Order.objects.filter(user=request.user)
    return render(request, 'orders/order_list.html', {'orders': orders})


@login_required
@customer_required
def order_detail(request, pk):
    order = get_object_or_404(Order, id=pk, user=request.user)
    return render(request, 'orders/order_detail.html', {'order': order})