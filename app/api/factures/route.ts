import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const factures = await prisma.facture.findMany({
      orderBy: { date_emission: 'desc' },
      include: { client: true }
    });
    return NextResponse.json(factures);
  } catch (error) {
    console.error('Error fetching factures:', error);
    return NextResponse.json(
      { error: 'خطأ في جلب الفواتير' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.client_id || !body.montant) {
      return NextResponse.json(
        { error: 'معرف العميل والمبلغ مطلوبان' },
        { status: 400 }
      );
    }

    // Check if client exists
    const client = await prisma.client.findUnique({
      where: { id: body.client_id }
    });

    if (!client) {
      return NextResponse.json(
        { error: 'العميل غير موجود' },
        { status: 400 }
      );
    }

    // Generate invoice number
    const lastFacture = await prisma.facture.findFirst({
      orderBy: { num_facture: 'desc' }
    });

    let nextNumber = 1;
    if (lastFacture) {
      const lastNumber = parseInt(lastFacture.num_facture.replace('FACT-', ''));
      nextNumber = lastNumber + 1;
    }

    const num_facture = `FACT-${nextNumber.toString().padStart(6, '0')}`;

    const facture = await prisma.facture.create({
      data: {
        num_facture,
        client_id: body.client_id,
        montant: parseFloat(body.montant),
        date_emission: body.date_emission || new Date().toISOString().split('T')[0],
        date_echeance: body.date_echeance || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        statut: body.statut || 'en_attente',
        description: body.description || ''
      },
      include: { client: true }
    });

    return NextResponse.json(facture, { status: 201 });
  } catch (error) {
    console.error('Error creating facture:', error);
    return NextResponse.json(
      { error: 'خطأ في إنشاء الفاتورة' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
