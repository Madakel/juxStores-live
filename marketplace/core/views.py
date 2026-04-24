from django.shortcuts import render
from products.models import Product, Category
from django.db.models import Q



# Create your views here.
from django.shortcuts import render

def welcome_view(request):
    return render(request, 'core/welcome.html')


def customer_home(request):
    products = Product.objects.all()
    categories = Category.objects.all()

    return render(request, 'core/customer_home.html', {
        'products': products,
        'categories': categories
    })



def customer_home(request):
    query = request.GET.get('q')

    products = Product.objects.all()

    if query:
        products = products.filter(
            Q(name__icontains=query) |
            Q(description__icontains=query)
        )

    categories = Category.objects.all()

    return render(request, 'core/customer_home.html', {
        'products': products,
        'categories': categories
    })