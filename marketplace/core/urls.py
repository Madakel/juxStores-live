from django.urls import path
from . import views

app_name = 'core'

urlpatterns = [
    path('', views.welcome_view, name='welcome'),
    path('home/', views.customer_home, name='customer_home'),
    path('about/', views.about_view, name='about'),
]