import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Menu from '@/models/Menu';

const SEED_MENU_ITEMS = [
  {
    name: 'Nasi Goreng Gen-Z Special',
    description: 'Nasi goreng rempah aromatik dengan topping ayam crispy, telur mata sapi, kerupuk, dan sambal matah segar.',
    price: 35000,
    category: 'Makanan',
    image: 'https://images.unsplash.com/photo-1603133872878-685f208b8482?auto=format&fit=crop&w=500&q=80',
    isAvailable: true,
  },
  {
    name: 'Mie Nyemek Premium',
    description: 'Mie dengan kuah nyemek gurih kental, sosis bratwurst, bakso sapi asli, telur bebek, dan sayuran hijau.',
    price: 28000,
    category: 'Makanan',
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=500&q=80',
    isAvailable: true,
  },
  {
    name: 'Ayam Geprek Mozzarella',
    description: 'Ayam goreng tepung renyah digeprek dengan cabai rawit pedas level 5 dan ditutup keju mozzarella leleh melimpah.',
    price: 32000,
    category: 'Makanan',
    image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=500&q=80',
    isAvailable: true,
  },
  {
    name: 'Rib-Eye Steak Truffle',
    description: 'Daging iga sapi premium panggang dengan saus jamur truffle hitam, mashed potato lembut, dan sayuran segar.',
    price: 125000,
    category: 'Makanan',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80',
    isAvailable: true,
  },
  {
    name: 'Es Kopi Susu Aren',
    description: 'Double shot espresso blend arabica-robusta dengan susu creamy segar dan sirup gula aren organik asli.',
    price: 18000,
    category: 'Minuman',
    image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=500&q=80',
    isAvailable: true,
  },
  {
    name: 'Matcha Latte Ice Cream',
    description: 'Teh hijau jepang (uji matcha) murni dikocok dengan susu segar hangat, disajikan dingin dengan topping es krim vanila.',
    price: 24000,
    category: 'Minuman',
    image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=500&q=80',
    isAvailable: true,
  },
  {
    name: 'Mango Mint Mojito',
    description: 'Soda segar dipadu dengan sirup mangga manis, perasan jeruk nipis, dan remasan daun mint segar pembakar semangat.',
    price: 22000,
    category: 'Minuman',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=500&q=80',
    isAvailable: true,
  },
  {
    name: 'Ice Peach Tea',
    description: 'Seduhan teh hitam wangi dipadukan dengan sirup persik dan potongan buah peach asli yang menyegarkan.',
    price: 16000,
    category: 'Minuman',
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80',
    isAvailable: true,
  },
  {
    name: 'Croffle Lotus Biscoff',
    description: 'Waffle renyah berbahan dasar croissant dengan taburan remahan biskuit Lotus Biscoff dan saus karamel karismatik.',
    price: 28000,
    category: 'Dessert',
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=500&q=80',
    isAvailable: true,
  },
  {
    name: 'Tiramisu Classico Jar',
    description: 'Kue tiramisu klasik Italia yang lembut direndam kopi espresso, keju mascarpone, dan taburan bubuk kakao premium.',
    price: 35000,
    category: 'Dessert',
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=500&q=80',
    isAvailable: true,
  },
  {
    name: 'Pancake Durian Montong',
    description: 'Gulungan crepes pandan tipis lembut berisi daging buah durian Montong murni berlimpah dan krim vanilla kocok.',
    price: 30000,
    category: 'Dessert',
    image: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=500&q=80',
    isAvailable: true,
  },
];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const force = searchParams.get('force') === 'true';

    // Attempt database connection
    await dbConnect(force);
    
    // Check if menu collection is empty
    let menuItems = await Menu.find({});
    
    if (menuItems.length === 0) {
      console.log('Menu collection is empty. Seeding initial menu items...');
      // Insert seed data
      await Menu.insertMany(SEED_MENU_ITEMS);
      menuItems = await Menu.find({});
    }
    
    // Map _id to id string for frontend compatibility
    const formattedItems = menuItems.map(item => ({
      id: item._id.toString(),
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category,
      image: item.image,
      isAvailable: item.isAvailable
    }));

    return NextResponse.json({ success: true, data: formattedItems, isMocked: false });
  } catch (error: any) {
    console.error('Database connection error in GET /api/menu:', error.message);
    
    // Graceful fallback to mocked items so front-end does not break
    const mockedItems = SEED_MENU_ITEMS.map((item, index) => ({
      id: `mock-${index + 1}`,
      ...item
    }));

    return NextResponse.json({ 
      success: true, 
      data: mockedItems, 
      isMocked: true,
      warning: 'Database offline, serving static fallback data.'
    });
  }
}
