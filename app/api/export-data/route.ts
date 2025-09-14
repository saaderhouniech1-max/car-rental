import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    if (!type) {
      return NextResponse.json(
        { error: 'نوع البيانات مطلوب' },
        { status: 400 }
      );
    }

    let data: any[] = [];
    let filename = '';

    switch (type) {
      case 'clients':
        data = await prisma.client.findMany({
          orderBy: { nom: 'asc' }
        });
        filename = 'clients-export.xlsx';
        break;
      case 'factures':
        data = await prisma.facture.findMany({
          orderBy: { date_emission: 'desc' },
          include: { client: true }
        });
        filename = 'factures-export.xlsx';
        break;
      case 'paiements':
        data = await prisma.paiement.findMany({
          orderBy: { date_paiement: 'desc' },
          include: { facture: true }
        });
        filename = 'paiements-export.xlsx';
        break;
      default:
        return NextResponse.json(
          { error: 'نوع البيانات غير صحيح' },
          { status: 400 }
        );
    }

    // For now, we'll return a simple JSON response
    // In a real implementation, you would generate an Excel file
    // using a library like 'xlsx' or 'exceljs'
    
    return NextResponse.json({
      success: true,
      data,
      count: data.length,
      filename
    });

  } catch (error) {
    console.error('Error exporting data:', error);
    return NextResponse.json(
      { error: 'خطأ في تصدير البيانات' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
