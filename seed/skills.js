const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load .env from server folder
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Skill = require('../models/Skill');
const connectDB = require('../config/db');

const skills = [
  // Programming
  { name: 'Python', category: 'Programming' },
  { name: 'JavaScript', category: 'Programming' },
  { name: 'Java', category: 'Programming' },
  { name: 'C++', category: 'Programming' },
  { name: 'C', category: 'Programming' },
  { name: 'TypeScript', category: 'Programming' },
  { name: 'Go', category: 'Programming' },
  { name: 'Rust', category: 'Programming' },

  // Web Development
  { name: 'React', category: 'Web Development' },
  { name: 'Node.js', category: 'Web Development' },
  { name: 'HTML/CSS', category: 'Web Development' },
  { name: 'Angular', category: 'Web Development' },
  { name: 'Vue.js', category: 'Web Development' },
  { name: 'Express.js', category: 'Web Development' },
  { name: 'MongoDB', category: 'Web Development' },
  { name: 'SQL', category: 'Web Development' },

  // Data Science & AI
  { name: 'Machine Learning', category: 'Data Science & AI' },
  { name: 'Data Analysis', category: 'Data Science & AI' },
  { name: 'Deep Learning', category: 'Data Science & AI' },
  { name: 'NLP', category: 'Data Science & AI' },

  // Design
  { name: 'UI/UX Design', category: 'Design' },
  { name: 'Figma', category: 'Design' },
  { name: 'Photoshop', category: 'Design' },
  { name: 'Video Editing', category: 'Design' },

  // Languages
  { name: 'English', category: 'Languages' },
  { name: 'Spanish', category: 'Languages' },
  { name: 'French', category: 'Languages' },
  { name: 'German', category: 'Languages' },
  { name: 'Japanese', category: 'Languages' },
  { name: 'Hindi', category: 'Languages' },

  // Music & Arts
  { name: 'Guitar', category: 'Music & Arts' },
  { name: 'Piano', category: 'Music & Arts' },
  { name: 'Singing', category: 'Music & Arts' },
  { name: 'Drawing', category: 'Music & Arts' },
  { name: 'Photography', category: 'Music & Arts' },

  // Academics
  { name: 'Mathematics', category: 'Academics' },
  { name: 'Physics', category: 'Academics' },
  { name: 'Chemistry', category: 'Academics' },
  { name: 'Statistics', category: 'Academics' },

  // Soft Skills
  { name: 'Public Speaking', category: 'Soft Skills' },
  { name: 'Communication', category: 'Soft Skills' },
  { name: 'Leadership', category: 'Soft Skills' },
];

const seedSkills = async () => {
  try {
    await connectDB();
    console.log('\n🌱 Seeding skills...');

    // Clear existing skills
    await Skill.deleteMany({});
    console.log('   Cleared existing skills.');

    // Insert all skills
    const inserted = await Skill.insertMany(skills);
    console.log(`   ✅ Inserted ${inserted.length} skills across ${[...new Set(skills.map((s) => s.category))].length} categories.\n`);

    // Show summary
    const categories = [...new Set(skills.map((s) => s.category))];
    for (const cat of categories) {
      const count = skills.filter((s) => s.category === cat).length;
      console.log(`   ${cat}: ${count} skills`);
    }

    console.log('\n✅ Seed complete!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seedSkills();
