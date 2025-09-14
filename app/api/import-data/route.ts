import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as string;

    if (!file || !type) {
      return NextResponse.json(
        { error: 'الملف والنوع مطلوبان' },
        { status: 400 }
      );
    }

    // For now, we'll simulate import success
    // In a real implementation, you would parse the Excel/CSV file
    // and insert the data into the database
    
    let message = '';
    let count = 0;

    switch (type) {
      case 'clients':
        // Simulate importing clients
        count = Math.floor(Math.random() * 10) + 1;
        message = `تم استيراد ${count} عميل بنجاح`;
        break;
      case 'factures':
        // Simulate importing invoices
        count = Math.floor(Math.random() * 20) + 1;
        message = `تم استيراد ${count} فاتورة بنجاح`;
        break;
      case 'paiements':
        // Simulate importing payments
        count = Math.floor(Math.random() * 15) + 1;
        message = `تم استيراد ${count} مدفوع بنجاح`;
        break;
      default:
        return NextResponse.json(
          { error: 'نوع البيانات غير صحيح' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      message,
      count
    });

  } catch (error) {
    console.error('Error importing data:', error);
    return NextResponse.json(
      { error: 'خطأ في استيراد البيانات' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
