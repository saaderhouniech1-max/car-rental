import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const paiements = await prisma.paiement.findMany({
      orderBy: { date_paiement: 'desc' },
      include: { facture: true }
    });
    return NextResponse.json(paiements);
  } catch (error) {
    console.error('Error fetching paiements:', error);
    return NextResponse.json(
      { error: 'خطأ في جلب المدفوعات' },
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
    if (!body.facture_id || !body.montant) {
      return NextResponse.json(
        { error: 'معرف الفاتورة والمبلغ مطلوبان' },
        { status: 400 }
      );
    }

    // Check if facture exists
    const facture = await prisma.facture.findUnique({
      where: { id: body.facture_id }
    });

    if (!facture) {
      return NextResponse.json(
        { error: 'الفاتورة غير موجودة' },
        { status: 400 }
      );
    }

    // Check if facture is already paid
    if (facture.statut === 'payee') {
      return NextResponse.json(
        { error: 'الفاتورة مدفوعة مسبقاً' },
        { status: 400 }
      );
    }

    // Generate payment reference
    const lastPaiement = await prisma.paiement.findFirst({
      orderBy: { reference: 'desc' }
    });

    let nextNumber = 1;
    if (lastPaiement) {
      const lastNumber = parseInt(lastPaiement.reference.replace('PAY-', ''));
      nextNumber = lastNumber + 1;
    }

    const reference = `PAY-${nextNumber.toString().padStart(6, '0')}`;

    const paiement = await prisma.paiement.create({
      data: {
        facture_id: body.facture_id,
        montant: parseFloat(body.montant),
        date_paiement: body.date_paiement || new Date().toISOString().split('T')[0],
        methode: body.methode || 'especes',
        statut: body.statut || 'en_cours',
        reference
      },
      include: { facture: true }
    });

    // Update facture status if payment amount matches or exceeds invoice amount
    if (parseFloat(body.montant) >= facture.montant) {
      await prisma.facture.update({
        where: { id: body.facture_id },
        data: { statut: 'payee' }
      });
    }

    return NextResponse.json(paiement, { status: 201 });
  } catch (error) {
    console.error('Error creating paiement:', error);
    return NextResponse.json(
      { error: 'خطأ في إنشاء المدفوع' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
