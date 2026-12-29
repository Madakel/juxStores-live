from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.auth.decorators import login_required
from django.db.models import Avg, Value, FloatField
from django.db.models.functions import Coalesce
from .models import Product, Review, Category
from django.contrib import messages
from .forms import ReviewForm
from orders.models import OrderItem


@login_required
def product_list(request, category_slug=None):
    category = None
    categories = Category.objects.all()#
    query = request.GET.get('q', '').strip()
    products = Product.objects.select_related('category').all()
    category_name = request.GET.get('category', '').strip()

    if category_slug:
        category = get_object_or_404(Category, slug=category_slug)
        products = products.filter(category=category)
    
    if query:
        products = products.filter(name__icontains=query)

    # Filter by category name (case-insensitive)
    if category_name:
        products = products.filter(category__name__iexact=category_name)

    context = {
        'category': category,
        'categories': categories,
        'products': products,
        'selected_category': category_name,
    }
    return render(request, 'products/product_list.html', context)




def product_detail(request, pk):
    product = get_object_or_404(Product, pk=pk)

    related_products = Product.objects.none()
    if product.category:
        related_products = (
            Product.objects.filter(category=product.category)
            .exclude(pk=product.pk)[:4]
        )

    return render(request, 'products/product_detail.html', {
        'product': product,
        'related_products': related_products,
    })


def category_products(request, pk):

    category = get_object_or_404(Category, id=pk)

    products = Product.objects.filter(
        category=category
    ).annotate(
        average_rating=Coalesce(
            Avg('reviews__rating'),
            Value(0.0),
            output_field=FloatField()
        )
    ).order_by('-average_rating')

    return render(request, 'products/product_list.html', {
        'category': category,
        'products': products
    })


@login_required
def add_review(request, pk):
    product = get_object_or_404(Product, pk=pk)

    if request.method == 'POST':
        form = ReviewForm(request.POST)
        if form.is_valid():
            # Prevent user from creating duplicate reviews on the same product
            existing_review = Review.objects.filter(product=product, user=request.user).first()
            if existing_review:
                existing_review.rating = form.cleaned_data['rating']
                existing_review.comment = form.cleaned_data['comment']
                existing_review.save()
                messages.success(request, "Your review has been updated.")
            else:
                review = form.save(commit=False)
                review.product = product
                review.user = request.user
                review.save()
                messages.success(request, "Thank you! Your review has been added.")

            return redirect('products:product_detail', pk=product.pk)
        else:
            messages.error(request, "Please provide a valid rating between 1 and 5 stars.")

    return redirect('products:product_detail', pk=product.pk)