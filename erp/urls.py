from django.urls import path
from . import views

app_name = 'erp'

urlpatterns = [
    path('', views.index_view, name='index'),
    path('api/admission/', views.submit_admission, name='submit_admission'),
    path('api/leave/', views.submit_leave, name='submit_leave'),
    path('api/chat/', views.post_chat, name='post_chat'),
    path('api/chat/clear/', views.clear_chat, name='clear_chat'),
    path('api/search-students/', views.search_students, name='search_students'),
    path('api/get-report-card/', views.get_report_card, name='get_report_card'),
]
