import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const clients = await prisma.client.findMany({
      orderBy: { nom: 'asc' }
    });
    return NextResponse.json(clients);
  } catch (error) {
    console.error('Error fetching clients:', error);
    return NextResponse.json(
      { error: 'خطأ في جلب العملاء' },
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
    if (!body.nom || !body.email) {
      return NextResponse.json(
        { error: 'الاسم والبريد الإلكتروني مطلوبان' },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingClient = await prisma.client.findUnique({
      where: { email: body.email }
    });

    if (existingClient) {
      return NextResponse.json(
        { error: 'البريد الإلكتروني موجود مسبقاً' },
        { status: 400 }
      );
    }

    const client = await prisma.client.create({
      data: {
        nom: body.nom,
        email: body.email,
        telephone: body.telephone || '',
        adresse: body.adresse || '',
        type: body.type || 'particulier',
        statut: body.statut || 'actif'
      }
    });

    return NextResponse.json(client, { status: 201 });
  } catch (error) {
    console.error('Error creating client:', error);
    return NextResponse.json(
      { error: 'خطأ في إنشاء العميل' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
