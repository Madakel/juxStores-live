from django.forms import ModelForm
from django import forms
from .models import Product, Review


from django import forms
from .models import Product, Category

class ProductForm(forms.ModelForm):
    category = forms.ModelChoiceField(queryset=Category.objects.all(), empty_label="Select Category")

    class Meta:
        model = Product
        fields = ['name', 'description', 'price', 'category']  # stock optional

class ReviewForm(forms.ModelForm):
    rating = forms.ChoiceField(
        choices=[(5, '★★★★★'), (4, '★★★★'), (3, '★★★'), (2, '★★'), (1, '★')],
        widget=forms.RadioSelect
    )
    class Meta:
        model = Review
        fields = ['rating', 'comment']