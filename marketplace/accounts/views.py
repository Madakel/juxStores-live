from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login, logout
from django.contrib import messages
from django.views.decorators.http import require_http_methods
from django.contrib.auth import get_user_model

User = get_user_model()


def login_view(request):
    """
    Handles user login authentication.
    If already logged in, redirects directly to the dashboard/home.
    """
    # Redirect authenticated users away from login page
    if request.user.is_authenticated:
        return redirect('core:welcome')

    if request.method == 'POST':
        email = request.POST.get('email', '').strip()
        password = request.POST.get('password', '')
        remember_me = request.POST.get('rememberMe')

        # Basic backend validation
        if not email or not password:
            messages.error(request, 'Please provide both email and password.')
            return render(request, 'accounts/login.html')

        # Django's default User model uses 'username'. 
        # Search for username corresponding to the provided email.
        try:
            user_obj = User.objects.get(email=email)
            username = user_obj.username
        except User.DoesNotExist:
            username = None

        # Authenticate user credentials
        user = authenticate(request, username=username, password=password)

        if user is not None:
            login(request, user)

            # Session expiration management for "Remember Me"
            if not remember_me:
                # Session expires when the user closes their browser
                request.session.set_expiry(0)
            else:
                # Keep session active for 2 weeks (1,209,600 seconds)
                request.session.set_expiry(1209600)

            messages.success(request, f'Welcome back, {user.first_name or user.username}!')
            
            # Redirect to intended page if set, otherwise fallback to home
            next_url = request.GET.get('next', 'core:welcome')
            return redirect(next_url)
        else:
            messages.error(request, 'Invalid email address or password.')
            return render(request, 'accounts/login.html')

    return render(request, 'accounts/login.html')


def register_view(request):
    if request.method == 'POST':
        print("POST request received!")  # Terminal Debug
        
        full_name = request.POST.get('full_name', '').strip()
        email = request.POST.get('email', '').strip()
        password = request.POST.get('password', '').strip()

        # Check for empty fields
        if not email or not password:
            messages.error(request, "Please fill in all required fields.")
            return render(request, 'accounts/register.html')

        # Check if user exists
        if User.objects.filter(email=email).exists():
            messages.error(request, "An account with this email already exists.")
            return render(request, 'accounts/register.html')

        try:
            # Create the user properly
            user = User.objects.create_user(
                username=email,  # or username=full_name based on custom user model
                email=email,
                password=password
            )
            
            messages.success(request, "Account created successfully!")
            print("User created! Redirecting to login...")  # Terminal Debug
            
            # MUST redirect to break the POST-refresh loop
            return redirect('accounts:login') 

        except Exception as e:
            print(f"Error creating user: {e}")  # Check your VS Code terminal for this error!
            messages.error(request, f"Error: {e}")
            return render(request, 'accounts/register.html')

    # GET request: render empty form
    return render(request, 'accounts/register.html')

@require_http_methods(["GET", "POST"])
def logout_view(request):
    """
    Logs out the current user and redirects to the login page.
    """
    logout(request)
    messages.info(request, 'You have been successfully logged out.')
    return redirect('accounts:login')