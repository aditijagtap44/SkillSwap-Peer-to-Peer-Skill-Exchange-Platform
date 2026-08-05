const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const UserSkill = require('../models/UserSkill');
const Skill = require('../models/Skill');
const connectDB = require('../config/db');

// ── 15 Bot Profiles ──────────────────────────────────────
const botProfiles = [
  {
    full_name: 'Sarah Chen',
    email: 'sarah.chen@bot.com',
    bio: '[bot] Full-stack developer passionate about React and ML. Loves teaching beginners.',
    location: 'San Francisco, USA',
    credibility_score: 4.5,
    teach: [
      { skill: 'React', proficiency: 'advanced' },
      { skill: 'JavaScript', proficiency: 'advanced' },
      { skill: 'Node.js', proficiency: 'intermediate' },
    ],
    learn: [
      { skill: 'Machine Learning', proficiency: 'beginner' },
      { skill: 'Python', proficiency: 'intermediate' },
    ],
  },
  {
    full_name: 'Raj Patel',
    email: 'raj.patel@bot.com',
    bio: '[bot] Data scientist at heart. Building ML models by day, playing guitar by night.',
    location: 'Bangalore, India',
    credibility_score: 4.2,
    teach: [
      { skill: 'Python', proficiency: 'advanced' },
      { skill: 'Machine Learning', proficiency: 'advanced' },
      { skill: 'Data Analysis', proficiency: 'advanced' },
      { skill: 'Statistics', proficiency: 'intermediate' },
    ],
    learn: [
      { skill: 'Guitar', proficiency: 'beginner' },
      { skill: 'React', proficiency: 'beginner' },
    ],
  },
  {
    full_name: 'Emily Watson',
    email: 'emily.watson@bot.com',
    bio: '[bot] UX designer and front-end enthusiast. Figma wizard seeking to learn backend skills.',
    location: 'London, UK',
    credibility_score: 3.8,
    teach: [
      { skill: 'UI/UX Design', proficiency: 'advanced' },
      { skill: 'Figma', proficiency: 'advanced' },
      { skill: 'HTML/CSS', proficiency: 'advanced' },
      { skill: 'Photoshop', proficiency: 'intermediate' },
    ],
    learn: [
      { skill: 'Node.js', proficiency: 'beginner' },
      { skill: 'MongoDB', proficiency: 'beginner' },
      { skill: 'Express.js', proficiency: 'beginner' },
    ],
  },
  {
    full_name: 'Carlos Mendez',
    email: 'carlos.mendez@bot.com',
    bio: '[bot] Java & C++ engineer with 5 years experience. Learning Japanese for fun!',
    location: 'Madrid, Spain',
    credibility_score: 4.0,
    teach: [
      { skill: 'Java', proficiency: 'advanced' },
      { skill: 'C++', proficiency: 'advanced' },
      { skill: 'SQL', proficiency: 'intermediate' },
      { skill: 'Spanish', proficiency: 'advanced' },
    ],
    learn: [
      { skill: 'Japanese', proficiency: 'beginner' },
      { skill: 'Go', proficiency: 'beginner' },
      { skill: 'TypeScript', proficiency: 'intermediate' },
    ],
  },
  {
    full_name: 'Luna Kim',
    email: 'luna.kim@bot.com',
    bio: '[bot] Creative content creator. Video editing pro & aspiring photographer. Love languages too!',
    location: 'Seoul, South Korea',
    credibility_score: 3.5,
    teach: [
      { skill: 'Video Editing', proficiency: 'advanced' },
      { skill: 'Photography', proficiency: 'intermediate' },
      { skill: 'Drawing', proficiency: 'intermediate' },
    ],
    learn: [
      { skill: 'English', proficiency: 'intermediate' },
      { skill: 'Python', proficiency: 'beginner' },
      { skill: 'UI/UX Design', proficiency: 'beginner' },
    ],
  },
  {
    full_name: 'Alex Turner',
    email: 'alex.turner@bot.com',
    bio: '[bot] DevOps engineer exploring Rust and Go. Plays piano on weekends.',
    location: 'Toronto, Canada',
    credibility_score: 4.1,
    teach: [
      { skill: 'Go', proficiency: 'advanced' },
      { skill: 'Python', proficiency: 'intermediate' },
      { skill: 'SQL', proficiency: 'advanced' },
      { skill: 'Piano', proficiency: 'intermediate' },
    ],
    learn: [
      { skill: 'Rust', proficiency: 'beginner' },
      { skill: 'Deep Learning', proficiency: 'beginner' },
      { skill: 'Guitar', proficiency: 'beginner' },
    ],
  },
  {
    full_name: 'Priya Sharma',
    email: 'priya.sharma@bot.com',
    bio: '[bot] NLP researcher and Hindi tutor. Helping bridge the language-tech gap.',
    location: 'Delhi, India',
    credibility_score: 4.7,
    teach: [
      { skill: 'NLP', proficiency: 'advanced' },
      { skill: 'Deep Learning', proficiency: 'advanced' },
      { skill: 'Python', proficiency: 'advanced' },
      { skill: 'Hindi', proficiency: 'advanced' },
    ],
    learn: [
      { skill: 'French', proficiency: 'beginner' },
      { skill: 'Public Speaking', proficiency: 'intermediate' },
      { skill: 'Leadership', proficiency: 'beginner' },
    ],
  },
  {
    full_name: 'Marcus Johnson',
    email: 'marcus.johnson@bot.com',
    bio: '[bot] Self-taught musician & math tutor. Believe in the power of peer learning.',
    location: 'Chicago, USA',
    credibility_score: 3.9,
    teach: [
      { skill: 'Guitar', proficiency: 'advanced' },
      { skill: 'Singing', proficiency: 'intermediate' },
      { skill: 'Mathematics', proficiency: 'advanced' },
      { skill: 'Public Speaking', proficiency: 'intermediate' },
    ],
    learn: [
      { skill: 'Piano', proficiency: 'beginner' },
      { skill: 'Python', proficiency: 'beginner' },
      { skill: 'Data Analysis', proficiency: 'beginner' },
    ],
  },
  {
    full_name: 'Sophie Dubois',
    email: 'sophie.dubois@bot.com',
    bio: '[bot] French-speaking Angular developer. Art lover & photography hobbyist.',
    location: 'Paris, France',
    credibility_score: 3.6,
    teach: [
      { skill: 'Angular', proficiency: 'advanced' },
      { skill: 'TypeScript', proficiency: 'advanced' },
      { skill: 'French', proficiency: 'advanced' },
      { skill: 'Photography', proficiency: 'intermediate' },
    ],
    learn: [
      { skill: 'React', proficiency: 'intermediate' },
      { skill: 'Vue.js', proficiency: 'beginner' },
      { skill: 'Drawing', proficiency: 'beginner' },
    ],
  },
  {
    full_name: 'James Okafor',
    email: 'james.okafor@bot.com',
    bio: '[bot] Backend engineer specialising in Express.js & MongoDB. Teaching communication skills.',
    location: 'Lagos, Nigeria',
    credibility_score: 4.3,
    teach: [
      { skill: 'Express.js', proficiency: 'advanced' },
      { skill: 'MongoDB', proficiency: 'advanced' },
      { skill: 'Node.js', proficiency: 'advanced' },
      { skill: 'Communication', proficiency: 'intermediate' },
    ],
    learn: [
      { skill: 'Machine Learning', proficiency: 'beginner' },
      { skill: 'Figma', proficiency: 'beginner' },
      { skill: 'Spanish', proficiency: 'beginner' },
    ],
  },
  {
    full_name: 'Yuki Tanaka',
    email: 'yuki.tanaka@bot.com',
    bio: '[bot] Rust enthusiast building systems programming tools. Also a chemistry nerd.',
    location: 'Tokyo, Japan',
    credibility_score: 4.4,
    teach: [
      { skill: 'Rust', proficiency: 'advanced' },
      { skill: 'C', proficiency: 'advanced' },
      { skill: 'C++', proficiency: 'intermediate' },
      { skill: 'Chemistry', proficiency: 'advanced' },
      { skill: 'Japanese', proficiency: 'advanced' },
    ],
    learn: [
      { skill: 'JavaScript', proficiency: 'beginner' },
      { skill: 'HTML/CSS', proficiency: 'beginner' },
      { skill: 'English', proficiency: 'intermediate' },
    ],
  },
  {
    full_name: 'Olivia Martinez',
    email: 'olivia.martinez@bot.com',
    bio: '[bot] Vue.js front-end developer & physics tutor. Passionate about STEM education.',
    location: 'Mexico City, Mexico',
    credibility_score: 3.7,
    teach: [
      { skill: 'Vue.js', proficiency: 'advanced' },
      { skill: 'JavaScript', proficiency: 'intermediate' },
      { skill: 'Physics', proficiency: 'advanced' },
      { skill: 'Spanish', proficiency: 'advanced' },
    ],
    learn: [
      { skill: 'Angular', proficiency: 'beginner' },
      { skill: 'TypeScript', proficiency: 'beginner' },
      { skill: 'German', proficiency: 'beginner' },
    ],
  },
  {
    full_name: 'Daniel Schmidt',
    email: 'daniel.schmidt@bot.com',
    bio: '[bot] German software architect. Mentoring leadership & system design. Learning piano.',
    location: 'Berlin, Germany',
    credibility_score: 4.6,
    teach: [
      { skill: 'Java', proficiency: 'advanced' },
      { skill: 'TypeScript', proficiency: 'advanced' },
      { skill: 'Leadership', proficiency: 'advanced' },
      { skill: 'German', proficiency: 'advanced' },
    ],
    learn: [
      { skill: 'Piano', proficiency: 'beginner' },
      { skill: 'Singing', proficiency: 'beginner' },
      { skill: 'Hindi', proficiency: 'beginner' },
    ],
  },
  {
    full_name: 'Aisha Rahman',
    email: 'aisha.rahman@bot.com',
    bio: '[bot] AI researcher focusing on deep learning and NLP. Loves teaching math.',
    location: 'Dubai, UAE',
    credibility_score: 4.8,
    teach: [
      { skill: 'Deep Learning', proficiency: 'advanced' },
      { skill: 'Machine Learning', proficiency: 'advanced' },
      { skill: 'Mathematics', proficiency: 'advanced' },
      { skill: 'Python', proficiency: 'advanced' },
    ],
    learn: [
      { skill: 'Photoshop', proficiency: 'beginner' },
      { skill: 'Video Editing', proficiency: 'beginner' },
      { skill: 'Communication', proficiency: 'intermediate' },
    ],
  },
  {
    full_name: 'Liam O\'Brien',
    email: 'liam.obrien@bot.com',
    bio: '[bot] Full-stack TypeScript dev. Hobby musician who draws in spare time.',
    location: 'Dublin, Ireland',
    credibility_score: 3.4,
    teach: [
      { skill: 'TypeScript', proficiency: 'advanced' },
      { skill: 'React', proficiency: 'intermediate' },
      { skill: 'Node.js', proficiency: 'intermediate' },
      { skill: 'English', proficiency: 'advanced' },
    ],
    learn: [
      { skill: 'Singing', proficiency: 'beginner' },
      { skill: 'Drawing', proficiency: 'beginner' },
      { skill: 'Statistics', proficiency: 'intermediate' },
      { skill: 'Go', proficiency: 'beginner' },
    ],
  },
];

// ── Seed function ────────────────────────────────────────
const seedBots = async () => {
  try {
    await connectDB();
    console.log('\n🤖 Seeding 15 bot users...\n');

    // Load the skills lookup table  (name → _id)
    const allSkills = await Skill.find({});
    const skillMap = {};
    allSkills.forEach((s) => (skillMap[s.name] = s._id));

    const passwordHash = await bcrypt.hash('BotPass@123', 10);

    let usersCreated = 0;
    let skillsAssigned = 0;

    for (const bot of botProfiles) {
      // Skip if user already exists
      const exists = await User.findOne({ email: bot.email });
      if (exists) {
        console.log(`   ⏭  ${bot.full_name} (${bot.email}) already exists — skipping`);
        continue;
      }

      // Create user
      const user = await User.create({
        full_name: bot.full_name,
        email: bot.email,
        password_hash: passwordHash,
        avatar_url: '',
        bio: bot.bio,
        location: bot.location,
        credibility_score: bot.credibility_score,
      });
      usersCreated++;

      // Assign "teach" skills
      for (const s of bot.teach) {
        const skillId = skillMap[s.skill];
        if (!skillId) {
          console.log(`   ⚠  Skill "${s.skill}" not found — skipping`);
          continue;
        }
        await UserSkill.create({
          user_id: user._id,
          skill_id: skillId,
          direction: 'teach',
          proficiency: s.proficiency,
        });
        skillsAssigned++;
      }

      // Assign "learn" skills
      for (const s of bot.learn) {
        const skillId = skillMap[s.skill];
        if (!skillId) {
          console.log(`   ⚠  Skill "${s.skill}" not found — skipping`);
          continue;
        }
        await UserSkill.create({
          user_id: user._id,
          skill_id: skillId,
          direction: 'learn',
          proficiency: s.proficiency,
        });
        skillsAssigned++;
      }

      console.log(`   ✅ ${bot.full_name}  |  ${bot.location}  |  teaches ${bot.teach.length} · learns ${bot.learn.length}`);
    }

    console.log(`\n🎉 Done!  ${usersCreated} users created, ${skillsAssigned} skill entries added.\n`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
};

seedBots();
