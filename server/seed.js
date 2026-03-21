require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./src/models/User');
const Charity = require('./src/models/Charity');

const charities = [
  {
    name: 'Golf Foundation',
    description: 'The Golf Foundation is the leading charity growing golf among young people across Great Britain and Ireland. We believe golf can transform lives by building confidence, resilience, and life skills in young people.',
    category: 'Youth & Education',
    website: 'https://golf-foundation.org',
    isFeatured: true,
    isActive: true,
    images: [],
    events: [
      { title: 'Junior Golf Day', date: new Date('2026-07-15'), description: 'Annual junior golf tournament open to all ages', location: 'St Andrews, Scotland' },
      { title: 'Coaching Workshop', date: new Date('2026-08-20'), description: 'Free coaching sessions for beginners', location: 'London, UK' }
    ]
  },
  {
    name: 'Macmillan Cancer Support',
    description: 'Macmillan Cancer Support provides medical, emotional, practical and financial support to people living with cancer, and campaigns for better cancer care. No one should face cancer alone.',
    category: 'Health & Wellbeing',
    website: 'https://www.macmillan.org.uk',
    isFeatured: false,
    isActive: true,
    images: [],
    events: [
      { title: 'Charity Golf Classic', date: new Date('2026-06-10'), description: 'Annual charity golf day raising funds for cancer support', location: 'Wentworth Club, Surrey' }
    ]
  },
  {
    name: 'Walking With The Wounded',
    description: 'Walking With The Wounded supports wounded, injured and sick veterans back into employment and independence. We believe every veteran deserves the chance to rebuild their life after service.',
    category: 'Veterans & Military',
    website: 'https://walkingwiththewounded.org.uk',
    isFeatured: false,
    isActive: true,
    images: [],
    events: [
      { title: 'Veterans Golf Day', date: new Date('2026-09-05'), description: 'Golf fundraiser supporting veteran rehabilitation', location: 'Royal Birkdale, Lancashire' }
    ]
  },
  {
    name: 'Mind Mental Health',
    description: 'Mind provides advice and support to empower anyone experiencing a mental health problem. We campaign to improve services, raise awareness, and promote understanding of mental health.',
    category: 'Mental Health',
    website: 'https://www.mind.org.uk',
    isFeatured: false,
    isActive: true,
    images: [],
    events: []
  },
  {
    name: 'Greenpeace UK',
    description: 'Greenpeace defends the natural world and promotes peace by investigating, exposing and confronting environmental abuse, and championing environmentally responsible solutions.',
    category: 'Environment',
    website: 'https://www.greenpeace.org.uk',
    isFeatured: false,
    isActive: true,
    images: [],
    events: []
  },
  {
    name: 'Age UK',
    description: 'Age UK is the country\'s leading charity dedicated to helping everyone make the most of later life. We provide services and support to over 7 million people each year.',
    category: 'Elderly Care',
    website: 'https://www.ageuk.org.uk',
    isFeatured: false,
    isActive: true,
    images: [],
    events: [
      { title: 'Senior Golf Open', date: new Date('2026-10-12'), description: 'Golf tournament for over 60s raising funds for elderly care', location: 'Sunningdale Golf Club, Berkshire' }
    ]
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');

    // Create admin user
    const existing = await User.findOne({ email: 'admin@digitalheroes.co.in' });
    if (existing) {
      console.log('Admin already exists — skipping user creation');
    } else {
      const hashed = await bcrypt.hash('Admin@1234', 12);
      await User.create({
        name: 'Digital Heroes Admin',
        email: 'admin@digitalheroes.co.in',
        password: hashed,
        role: 'admin',
        isVerified: true,
        isActive: true,
      });
      console.log('✅ Admin created');
      console.log('   Email:    admin@digitalheroes.co.in');
      console.log('   Password: Admin@1234');
    }

    // Seed charities
    const count = await Charity.countDocuments();
    if (count > 0) {
      console.log(`Charities already exist (${count} found) — skipping charity seed`);
    } else {
      await Charity.insertMany(charities);
      console.log(`✅ ${charities.length} charities seeded`);
    }

    console.log('\nSeed complete!');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
