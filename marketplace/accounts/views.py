from django.shortcuts import render

# Create your views here.
from django.shortcuts import render, redirect
from django.contrib.auth import login, authenticate, logout
from .forms import UserRegisterForm

def register_view(request):
    if request.method == 'POST':
        form = UserRegisterForm(request.POST)
        if form.is_valid():
            user = form.save()
            return redirect('accounts:login')
    else:
        form = UserRegisterForm()

    return render(request, 'accounts/register.html', {'form': form})


def login_view(request):
    if request.method == 'POST':
        username = request.POST['username']
        password = request.POST['password']

        user = authenticate(request, username=username, password=password)

        print("LOGIN ATTEMPT:", username)
        print("AUTH USER:", user)

        if user is not None:
            login(request, user)

            if user.is_superuser:
                return redirect('core:welcome')
            elif user.role == 'vendor':
                return redirect('stores:vendor_dashboard')
            else:
                return redirect('core:customer_home')
        else:
            return render(request, 'accounts/login.html', {'error': 'Invalid username or password.'})

    return render(request, 'accounts/login.html')


def logout_view(request):
    logout(request)
    return redirect('core:welcome')