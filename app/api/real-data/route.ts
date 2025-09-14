import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const [clients, factures, paiements] = await Promise.all([
      prisma.client.findMany({
        orderBy: { nom: 'asc' }
      }),
      prisma.facture.findMany({
        orderBy: { date_emission: 'desc' },
        include: { client: true }
      }),
      prisma.paiement.findMany({
        orderBy: { date_paiement: 'desc' },
        include: { facture: true }
      })
    ]);

    return NextResponse.json({
      clients,
      factures,
      paiements
    });
  } catch (error) {
    console.error('Error fetching real data:', error);
    return NextResponse.json(
      { error: 'خطأ في جلب البيانات' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
