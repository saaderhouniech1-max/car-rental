import React from 'react';
import RealDataManager from '@/components/RealDataManager';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Database, Users, FileText, CreditCard, Upload, Download } from 'lucide-react';

export default function RealDataPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">
          نظام إدارة البيانات الحقيقية
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          إدارة البيانات الحقيقية للعملاء والفواتير والمدفوعات مع إمكانية الاستيراد والتصدير
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي العملاء</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">
              +0 من الشهر الماضي
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الفواتير</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">
              +0 من الشهر الماضي
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي المدفوعات</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">
              +0 من الشهر الماضي
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">حالة النظام</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">نشط</div>
            <p className="text-xs text-muted-foreground">
              قاعدة البيانات متصلة
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              استيراد البيانات
            </CardTitle>
            <CardDescription>
              استيراد البيانات من ملفات Excel أو CSV
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-medium">الخطوات:</h4>
              <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
                <li>تحضير ملف Excel أو CSV بالبيانات</li>
                <li>اختيار نوع البيانات (عملاء، فواتير، مدفوعات)</li>
                <li>رفع الملف والنقر على استيراد</li>
                <li>مراجعة البيانات المستوردة</li>
              </ol>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>ملاحظة:</strong> تأكد من أن تنسيق الملف يتطابق مع هيكل البيانات المطلوب
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              تصدير البيانات
            </CardTitle>
            <CardDescription>
              تصدير البيانات إلى ملفات Excel
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-medium">الميزات:</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                <li>تصدير جميع البيانات أو حسب الفلتر</li>
                <li>تنسيق Excel قابل للتعديل</li>
                <li>تضمين العلاقات بين الجداول</li>
                <li>إمكانية التصدير المجدول</li>
              </ul>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-green-800">
                <strong>مفيد:</strong> استخدم التصدير للنسخ الاحتياطية والتحليل
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              إدارة البيانات
            </CardTitle>
            <CardDescription>
              إضافة وتعديل وحذف البيانات
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-medium">الوظائف:</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                <li>إدارة العملاء والبيانات الشخصية</li>
                <li>إنشاء وتتبع الفواتير</li>
                <li>تسجيل المدفوعات والمدفوعات</li>
                <li>مراقبة حالة الحسابات</li>
              </ul>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <p className="text-sm text-purple-800">
                <strong>أمان:</strong> جميع العمليات محمية ومؤمنة
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <RealDataManager />
    </div>
  );
}
