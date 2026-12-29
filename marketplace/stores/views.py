from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from accounts.decorators import vendor_required
from accounts.forms import UserRegisterForm
from .models import Store
from products.models import Product
from products.forms import ProductForm


@login_required
@vendor_required
def vendor_dashboard(request):
    store = get_object_or_404(Store, owner=request.user)
    products = Product.objects.filter(store=store)

    return render(request, 'stores/vendor_dashboard.html', {
        'store': store,
        'products': products
    })


@login_required
@vendor_required
def product_add(request):
    store = get_object_or_404(Store, owner=request.user)

    if request.method == 'POST':
        form = ProductForm(request.POST, request.FILES)
        if form.is_valid():
            product = form.save(commit=False)
            product.store = store
            product.save()
            return redirect('stores:vendor_dashboard')
    else:
        form = ProductForm()

    return render(request, 'stores/product_form.html', {'form': form})


@login_required
@vendor_required
def product_edit(request, pk):
    store = get_object_or_404(Store, owner=request.user)
    product = get_object_or_404(Product, id=pk, store=store)

    if request.method == 'POST':
        form = ProductForm(request.POST, request.FILES, instance=product)
        if form.is_valid():
            form.save()
            return redirect('stores:vendor_dashboard')
    else:
        form = ProductForm(instance=product)

    return render(request, 'stores/product_form.html', {'form': form})


@login_required
@vendor_required
def product_delete(request, pk):
    store = get_object_or_404(Store, owner=request.user)
    product = get_object_or_404(Product, id=pk, store=store)

    product.delete()
    return redirect('stores:vendor_dashboard')


def register_view(request):
    if request.method == 'POST':
        form = UserRegisterForm(request.POST)
        if form.is_valid():
            user = form.save()

            if user.role == 'vendor':
                Store.objects.create(
                    owner=user,
                    name=f"{user.username}'s Store"
                )

            return redirect('accounts:login')
        

def create_store(request):
    if request.method == "POST":
        name = request.POST.get("name")

        Store.objects.create(
            owner=request.user,
            name=name
        )
        return redirect("stores:vendor_dashboard")

    return render(request, "stores/create_store.html")