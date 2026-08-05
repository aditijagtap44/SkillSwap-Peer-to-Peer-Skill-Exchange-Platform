const UserSkill = require('../models/UserSkill');
const User = require('../models/User');
const Connection = require('../models/Connection');

/**
 * Recommendation Engine — Weighted Matching Algorithm
 *
 * Factors:
 *   1. Skill Overlap  (weight: 0.50) — Do our skills complement each other?
 *   2. Proficiency Gap (weight: 0.25) — Is the teacher more skilled than learner?
 *   3. Credibility     (weight: 0.25) — How reliable is this user?
 *
 * Match Types:
 *   MUTUAL       → 1.0 (both sides benefit)
 *   THEY_HELP_ME → 0.6 (they teach what I learn)
 *   I_HELP_THEM  → 0.4 (I teach what they learn)
 */

const PROFICIENCY_MAP = { beginner: 1, intermediate: 2, advanced: 3 };

async function getRecommendations(currentUserId) {
  // 1. Fetch current user's skills
  const mySkills = await UserSkill.find({ user_id: currentUserId });
  const myTeachSkillIds = mySkills
    .filter((s) => s.direction === 'teach')
    .map((s) => s.skill_id.toString());
  const myLearnSkillIds = mySkills
    .filter((s) => s.direction === 'learn')
    .map((s) => s.skill_id.toString());

  if (myTeachSkillIds.length === 0 && myLearnSkillIds.length === 0) {
    return { results: [], message: 'Add skills to get recommendations.' };
  }

  // 2. Fetch all other users' skills
  const allOtherSkills = await UserSkill.find({
    user_id: { $ne: currentUserId },
  }).populate('skill_id');

  // Group by user
  const candidateMap = {};
  for (const us of allOtherSkills) {
    const uid = us.user_id.toString();
    if (!candidateMap[uid]) {
      candidateMap[uid] = { teaches: [], learns: [] };
    }
    if (us.direction === 'teach') {
      candidateMap[uid].teaches.push(us);
    } else {
      candidateMap[uid].learns.push(us);
    }
  }

  // 3. Get existing connections to filter out
  const existingConnections = await Connection.find({
    $or: [
      { requester_id: currentUserId },
      { responder_id: currentUserId },
    ],
    status: { $in: ['pending', 'accepted'] },
  });

  const connectedUserIds = new Set();
  for (const conn of existingConnections) {
    connectedUserIds.add(conn.requester_id.toString());
    connectedUserIds.add(conn.responder_id.toString());
  }
  connectedUserIds.delete(currentUserId.toString());

  // 4. Score each candidate
  const results = [];

  // Build my skill lookup for proficiency
  const mySkillProficiency = {};
  for (const s of mySkills) {
    mySkillProficiency[`${s.skill_id}_${s.direction}`] = s.proficiency;
  }

  for (const [candidateId, candidate] of Object.entries(candidateMap)) {
    // Skip already connected
    if (connectedUserIds.has(candidateId)) continue;

    // Factor 1: Skill Overlap
    const theyTeachIWant = candidate.teaches.filter((s) =>
      myLearnSkillIds.includes(s.skill_id._id.toString())
    );
    const iTeachTheyWant = candidate.learns.filter((s) =>
      myTeachSkillIds.includes(s.skill_id._id.toString())
    );

    let matchType, overlapScore;

    if (theyTeachIWant.length > 0 && iTeachTheyWant.length > 0) {
      matchType = 'MUTUAL';
      overlapScore = 1.0;
    } else if (theyTeachIWant.length > 0) {
      matchType = 'THEY_HELP_ME';
      overlapScore = 0.6;
    } else if (iTeachTheyWant.length > 0) {
      matchType = 'I_HELP_THEM';
      overlapScore = 0.4;
    } else {
      continue; // No overlap — skip
    }

    // Factor 2: Proficiency Gap
    const gaps = [];
    for (const skill of theyTeachIWant) {
      const teacherLevel = PROFICIENCY_MAP[skill.proficiency] || 1;
      const myLevel =
        PROFICIENCY_MAP[
          mySkillProficiency[`${skill.skill_id._id}_learn`]
        ] || 1;
      const gap = teacherLevel - myLevel;
      gaps.push(gap > 0 ? gap / 2 : 0);
    }
    const proficiencyScore = gaps.length > 0
      ? gaps.reduce((a, b) => a + b, 0) / gaps.length
      : 0;

    // Factor 3: Credibility (fetched later in bulk)
    // Store candidate for now
    results.push({
      userId: candidateId,
      matchType,
      overlapScore,
      proficiencyScore,
      theyTeachIWant: theyTeachIWant.map((s) => ({
        name: s.skill_id.name,
        proficiency: s.proficiency,
      })),
      iTeachTheyWant: iTeachTheyWant.map((s) => ({
        name: s.skill_id.name,
        proficiency: s.proficiency,
      })),
    });
  }

  if (results.length === 0) {
    return { results: [], message: 'No matching users found.' };
  }

  // 5. Fetch all candidate users for credibility scores
  const candidateIds = results.map((r) => r.userId);
  const users = await User.find({ _id: { $in: candidateIds } });
  const userMap = {};
  for (const u of users) {
    userMap[u._id.toString()] = u;
  }

  // 6. Calculate final scores
  const scoredResults = results.map((r) => {
    const user = userMap[r.userId];
    const credScore = user ? (user.credibility_score || 0) / 5 : 0;

    const totalScore =
      0.5 * r.overlapScore +
      0.25 * r.proficiencyScore +
      0.25 * credScore;

    return {
      user: user || { _id: r.userId },
      matchType: r.matchType,
      score: Math.round(totalScore * 100),
      matchingSkills: {
        theyTeachYou: r.theyTeachIWant,
        youTeachThem: r.iTeachTheyWant,
      },
    };
  });

  // 7. Sort by score DESC, return top 20
  scoredResults.sort((a, b) => b.score - a.score);

  return { results: scoredResults.slice(0, 20) };
}

module.exports = { getRecommendations };
