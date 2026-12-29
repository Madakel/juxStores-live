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
    class Meta:
        model = Review
        fields = ['rating', 'comment']
        widgets = {
            'rating': forms.RadioSelect(choices=[(i, f"{i} Star") for i in range(1, 6)]),
            'comment': forms.Textarea(attrs={
                'rows': 4,
                'placeholder': 'Write your feedback here...',
                'class': 'checkout-input'
            }),
        }

    class Meta:
        model = Review
        fields = ['rating', 'comment']