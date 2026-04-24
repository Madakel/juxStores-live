from django.shortcuts import redirect
from stores.models import Store

def vendor_required(view_func):
    def wrapper(request, *args, **kwargs):
        if not request.user.is_authenticated:
            return redirect('accounts:login')

        if request.user.role != 'vendor':
            return redirect('core:customer_home')

        store = Store.objects.filter(owner=request.user).first()

        if not store:
            return redirect('stores:create_store')

        return view_func(request, *args, **kwargs)
    return wrapper

def customer_required(view_func):
    def wrapper(request, *args, **kwargs):
        if request.user.is_authenticated and request.user.role == 'customer':
            return view_func(request, *args, **kwargs)
        return redirect('core:welcome')
    return wrapper