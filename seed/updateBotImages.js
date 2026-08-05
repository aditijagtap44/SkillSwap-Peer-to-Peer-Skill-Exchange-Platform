const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const connectDB = require('../config/db');

// Realistic human portrait avatars (randomuser.me) & location-based banners (Unsplash)
const botImages = [
  { email: 'sarah.chen@bot.com',       avatar: 'https://randomuser.me/api/portraits/women/75.jpg',  banner: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=800&h=200&fit=crop' },  // San Francisco
  { email: 'raj.patel@bot.com',        avatar: 'https://randomuser.me/api/portraits/men/86.jpg',    banner: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&h=200&fit=crop' },  // Bangalore / India
  { email: 'emily.watson@bot.com',     avatar: 'https://randomuser.me/api/portraits/women/17.jpg',  banner: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&h=200&fit=crop' },  // London
  { email: 'carlos.mendez@bot.com',    avatar: 'https://randomuser.me/api/portraits/men/62.jpg',    banner: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=800&h=200&fit=crop' },  // Madrid
  { email: 'luna.kim@bot.com',         avatar: 'https://randomuser.me/api/portraits/women/79.jpg',  banner: 'https://images.unsplash.com/photo-1517154421773-0529f29ea451?w=800&h=200&fit=crop' },  // Seoul
  { email: 'alex.turner@bot.com',      avatar: 'https://randomuser.me/api/portraits/men/32.jpg',    banner: 'https://images.unsplash.com/photo-1517935706615-2717063c2225?w=800&h=200&fit=crop' },  // Toronto
  { email: 'priya.sharma@bot.com',     avatar: 'https://randomuser.me/api/portraits/women/49.jpg',  banner: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800&h=200&fit=crop' },  // Delhi
  { email: 'marcus.johnson@bot.com',   avatar: 'https://randomuser.me/api/portraits/men/81.jpg',    banner: 'https://images.unsplash.com/photo-1494522855154-9297ac14b55f?w=800&h=200&fit=crop' },  // Chicago
  { email: 'sophie.dubois@bot.com',    avatar: 'https://randomuser.me/api/portraits/women/28.jpg',  banner: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800&h=200&fit=crop' },  // Paris
  { email: 'james.okafor@bot.com',     avatar: 'https://randomuser.me/api/portraits/men/83.jpg',    banner: 'https://images.unsplash.com/photo-1618828665011-0abd973f7bb8?w=800&h=200&fit=crop' },  // Lagos
  { email: 'yuki.tanaka@bot.com',      avatar: 'https://randomuser.me/api/portraits/men/72.jpg',    banner: 'https://images.unsplash.com/photo-1480796927426-f609979314bd?w=800&h=200&fit=crop' },  // Tokyo
  { email: 'olivia.martinez@bot.com',  avatar: 'https://randomuser.me/api/portraits/women/44.jpg',  banner: 'https://images.unsplash.com/photo-1518659526054-190340b32735?w=800&h=200&fit=crop' },  // Mexico City
  { email: 'daniel.schmidt@bot.com',   avatar: 'https://randomuser.me/api/portraits/men/36.jpg',    banner: 'https://images.unsplash.com/photo-1560969184-10fe8719e047?w=800&h=200&fit=crop' },  // Berlin
  { email: 'aisha.rahman@bot.com',     avatar: 'https://randomuser.me/api/portraits/women/57.jpg',  banner: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&h=200&fit=crop' },  // Dubai
  { email: 'liam.obrien@bot.com',      avatar: 'https://randomuser.me/api/portraits/men/11.jpg',    banner: 'https://images.unsplash.com/photo-1549918864-48ac978761a4?w=800&h=200&fit=crop' },  // Dublin
];

const updateBotImages = async () => {
  try {
    await connectDB();
    console.log('\n🖼  Updating bot profile & banner images...\n');

    const db = mongoose.connection.db;
    let updated = 0;

    for (const bot of botImages) {
      const result = await db.collection('users').updateOne(
        { email: bot.email },
        { $set: { avatar_url: bot.avatar, banner_url: bot.banner } }
      );
      if (result.modifiedCount > 0) {
        updated++;
        console.log(`   ✅ ${bot.email}`);
      } else {
        console.log(`   ⏭  ${bot.email} (not found or unchanged)`);
      }
    }

    console.log(`\n🎉 Updated ${updated} bot users with images.\n`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err);
    process.exit(1);
  }
};

updateBotImages();
