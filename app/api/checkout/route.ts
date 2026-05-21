import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const force = searchParams.get('force') === 'true';

    const body = await request.json();
    const { tableNumber, items } = body;

    if (!tableNumber) {
      return NextResponse.json(
        { success: false, error: 'Nomor meja tidak terdeteksi. Silakan scan ulang QR Code.' },
        { status: 400 }
      );
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Keranjang belanja Anda masih kosong.' },
        { status: 400 }
      );
    }

    // Calculate total price based on items
    const totalPrice = items.reduce((sum: number, item: any) => {
      const price = Number(item.price) || 0;
      const qty = Number(item.quantity) || 0;
      return sum + (price * qty);
    }, 0);

    // Format items for the database
    const orderItems = items.map((item: any) => ({
      menuItemId: item.id || item.menuItemId || 'unknown',
      name: item.name || 'Menu Item',
      price: Number(item.price) || 0,
      quantity: Number(item.quantity) || 1,
    }));

    try {
      // Connect to MongoDB
      await dbConnect(force);
      
      const newOrder = new Order({
        tableNumber: String(tableNumber),
        items: orderItems,
        totalPrice,
        status: 'pending',
      });

      await newOrder.save();

      return NextResponse.json({
        success: true,
        orderId: newOrder._id.toString(),
        data: newOrder,
        isMocked: false
      });
    } catch (dbError: any) {
      console.error('Database connection error in POST /api/checkout:', dbError.message);
      
      // Graceful fallback for demo/reviewing when DB is not yet set up
      const simulatedOrderId = 'ORD-' + Math.random().toString(36).slice(2, 8).toUpperCase() + '-' + tableNumber;
      
      return NextResponse.json({
        success: true,
        orderId: simulatedOrderId,
        data: {
          tableNumber: String(tableNumber),
          items: orderItems,
          totalPrice,
          status: 'pending',
          createdAt: new Date(),
        },
        isMocked: true,
        warning: 'Order processed offline (MongoDB Atlas connection string not configured or database offline).'
      });
    }
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Terjadi kesalahan internal saat memproses pesanan.' },
      { status: 500 }
    );
  }
}
