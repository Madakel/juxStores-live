from django.shortcuts import render,get_object_or_404,redirect
from django.contrib.auth.decorators import login_required
from .models import Product, Review, Category
from .forms import ReviewForm
from django.db.models import Avg
from orders.models import OrderItem
# Create your views here.

@login_required
def product_list(request):
    products = Product.objects.annotate(average_rating=Avg('reviews__rating').order_by('-average_rating'))
    return render(request, 'products/product_list.html', {'products': products})


def product_detail(request, pk):
    product = get_object_or_404(Product, id=pk)
    return render(request, 'products/product_detail.html', {'product': product})


def category_products(request, pk):
    category = get_object_or_404(Category, id=pk)
    products = Product.objects.filter(category=category)

    return render(request, 'products/category_list.html', {
        'category': category,
        'products': products
    })


@login_required
def add_review(request, pk):
    product = get_object_or_404(Product, id=pk)

    has_bought = OrderItem.objects.filter(
        order__user=request.user,
        product=product
    ).exists()

    if not has_bought:
        return redirect('products:product_detail', pk=pk)

    review, created = Review.objects.get_or_create(
        product=product,
        user=request.user
    )

    if request.method == 'POST':
        form = ReviewForm(request.POST, instance=review)
        if form.is_valid():
            form.save()
            return redirect('products:product_detail', pk=product.id)
    else:
        form = ReviewForm(instance=review)

    return render(request, 'products/review_form.html', {
        'form': form,
        'product': product
    })