// app/api/registrations/route.js
import { NextResponse } from 'next/server';
import db from '@/app/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  try {
    const data = await db.getObjectDefault('/registrations', []);
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const newEntry = {
      id: uuidv4(),
      name: body.name,
      phone: body.phone, // فیلد جدید
      count: parseInt(body.count),
      movie: body.movie,
      createdAt: new Date().toISOString(),
    };

    await db.push('/registrations[]', newEntry);
    return NextResponse.json({ message: 'ثبت شد', data: newEntry });
  } catch (error) {
    return NextResponse.json({ error: 'خطا در ثبت' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const body = await req.json();
    const { id, name, phone, count } = body; // دریافت تلفن

    const index = await db.getIndex('/registrations', id);

    if (index === -1) {
      return NextResponse.json({ error: 'یافت نشد' }, { status: 404 });
    }

    await db.push(`/registrations[${index}]/name`, name);
    await db.push(`/registrations[${index}]/phone`, phone); // آپدیت تلفن
    await db.push(`/registrations[${index}]/count`, parseInt(count));

    return NextResponse.json({ message: 'ویرایش شد' });
  } catch (error) {
    return NextResponse.json({ error: 'خطا در ویرایش' }, { status: 500 });
  }
}
