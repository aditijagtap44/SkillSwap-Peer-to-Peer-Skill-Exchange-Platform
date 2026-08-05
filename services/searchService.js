const User = require('../models/User');
const Skill = require('../models/Skill');
const UserSkill = require('../models/UserSkill');

/**
 * Search Service — Find users by name, skill, or category
 * Uses MongoDB $regex for case-insensitive matching
 */

async function search(query, filters = {}) {
  if (!query || query.trim().length === 0) {
    return { results: [], total: 0 };
  }

  const searchTerm = query.trim();

  // Step 1: Search users by name
  const usersByName = await User.find({
    full_name: { $regex: searchTerm, $options: 'i' },
  }).lean();

  // Step 2: Search skills matching the query
  const matchingSkills = await Skill.find({
    $or: [
      { name: { $regex: searchTerm, $options: 'i' } },
      { category: { $regex: searchTerm, $options: 'i' } },
    ],
  });

  const matchingSkillIds = matchingSkills.map((s) => s._id);

  // Step 3: Find users who have those skills
  let userSkillQuery = { skill_id: { $in: matchingSkillIds } };

  // Apply direction filter
  if (filters.direction && ['teach', 'learn'].includes(filters.direction)) {
    userSkillQuery.direction = filters.direction;
  }

  // Apply proficiency filter
  if (
    filters.proficiency &&
    ['beginner', 'intermediate', 'advanced'].includes(filters.proficiency)
  ) {
    userSkillQuery.proficiency = filters.proficiency;
  }

  const userSkills = await UserSkill.find(userSkillQuery)
    .populate('user_id')
    .populate('skill_id');

  // Step 4: Build results with deduplication (exclude current user)
  const resultMap = {};
  const excludeUserId = filters.userId || null;

  // Add name matches
  for (const user of usersByName) {
    const uid = user._id.toString();
    if (excludeUserId && uid === excludeUserId) continue;
    resultMap[uid] = {
      user: {
        _id: user._id,
        full_name: user.full_name,
        avatar_url: user.avatar_url,
        banner_url: user.banner_url,
        credibility_score: user.credibility_score,
        bio: user.bio,
        location: user.location,
      },
      matchedBy: 'name',
      matchedSkill: null,
      direction: null,
      proficiency: null,
    };
  }

  // Add/upgrade skill matches
  for (const us of userSkills) {
    if (!us.user_id) continue;
    const uid = us.user_id._id.toString();
    if (excludeUserId && uid === excludeUserId) continue;

    if (resultMap[uid] && resultMap[uid].matchedBy === 'name') {
      // Upgrade to "both"
      resultMap[uid].matchedBy = 'both';
      resultMap[uid].matchedSkill = us.skill_id.name;
      resultMap[uid].direction = us.direction;
      resultMap[uid].proficiency = us.proficiency;
    } else if (!resultMap[uid]) {
      resultMap[uid] = {
        user: {
          _id: us.user_id._id,
          full_name: us.user_id.full_name,
          avatar_url: us.user_id.avatar_url,
          banner_url: us.user_id.banner_url,
          credibility_score: us.user_id.credibility_score,
          bio: us.user_id.bio,
          location: us.user_id.location,
        },
        matchedBy: 'skill',
        matchedSkill: us.skill_id.name,
        direction: us.direction,
        proficiency: us.proficiency,
      };
    }
  }

  // Step 5: Sort — skill/both matches first, then by credibility
  const results = Object.values(resultMap);
  results.sort((a, b) => {
    // Skill matches rank higher
    const aRank = a.matchedBy === 'name' ? 0 : 1;
    const bRank = b.matchedBy === 'name' ? 0 : 1;
    if (bRank !== aRank) return bRank - aRank;
    // Then by credibility
    return (b.user.credibility_score || 0) - (a.user.credibility_score || 0);
  });

  return { results, total: results.length };
}

module.exports = { search };
