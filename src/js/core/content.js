window.FL = window.FL || {};
/* All book text in one place: stop titles, hooks, takeaways, questions and nightly prompts. Ideas paraphrased from Dan Koe, credited in `credit`. */
FL.content = (function () {
  const levels = [
    { n: 1, act: 1, title: 'You before results', hook: 'Results come from who you are, not just what you do.', takeaway: 'Live like the future you now. The results catch up.' },
    { n: 2, act: 1, title: 'Secret goals', hook: 'Every habit you keep is working for something.', takeaway: 'Find what a habit protects, and you can finally let it go.' },
    { n: 3, act: 1, title: 'The identity loop', hook: 'Who you think you are keeps choosing for you.', takeaway: 'You are not your loop. You can break it where you defend it.' },
    { n: 4, act: 1, title: 'Levels of mind', hook: 'The same life looks different from each step up.', takeaway: 'Growth is seeing the next step, not jumping to the top.' },
    { n: 5, act: 1, title: 'Steering', hook: 'Smart is not knowing the way. Smart is correcting course.', takeaway: 'Drift is normal. Quitting is the only real failure.' },
    { n: 6, act: 2, title: 'What you tolerate', hook: 'The quiet things you put up with add up.', takeaway: 'What you tolerate, you keep. Naming it is the first move.' },
    { n: 7, act: 2, title: 'The road you are on', hook: 'Look honestly down the road you are already on.', takeaway: 'You just saw the cost. Use it as fuel, not as shame.' },
    { n: 8, act: 2, title: 'Your armor', hook: 'Some of what holds you back is actually protecting you.', takeaway: 'Armor kept you safe once. You can be lighter now.' },
    { n: 9, act: 2, title: 'Let it go', hook: 'Some weight belongs to the past. Tonight you can set it down.', takeaway: 'Regret is information, not a sentence.' },
    { n: 10, act: 2, title: 'The Tuesday you want', hook: 'Picture an ordinary day in the life you actually want.', takeaway: 'Act like that person this week, even a little.' },
    { n: 11, act: 3, title: 'Name the enemy', hook: 'The real enemy is a pattern inside you. Give it a face.', takeaway: 'A named enemy can be fought. A vague one wins.' },
    { n: 12, act: 3, title: 'Compress', hook: 'Squeeze everything you found into two clear lines.', takeaway: 'Two sentences: what you refuse, and what you build.' },
    { n: 13, act: 3, title: 'Lenses', hook: 'Goals are lenses that change what you notice.', takeaway: 'A year, a month, and tomorrow, all pointing the same way.' },
    { n: 14, act: 3, title: 'Your game', hook: 'Turn everything into a game you actually want to play.', takeaway: 'You have stakes, a mission, a boss, and quests. Play.' }
  ];

  const acts = ['Understand', 'Dig', 'Build'];

  const stages = [
    { name: 'Impulsive', line: 'I want it, so I do it. Things are all good or all bad.' },
    { name: 'Self-Protective', line: 'The world is risky, so I look out for myself first.' },
    { name: 'Conformist', line: 'The group’s rules feel like simply how things are.' },
    { name: 'Self-Aware', line: 'I notice my inner life doesn’t match the role I play.' },
    { name: 'Conscientious', line: 'I set my own standards and hold myself to them.' },
    { name: 'Individualist', line: 'My principles came from my context. I hold them loosely.' },
    { name: 'Strategist', line: 'I work within systems while seeing my part in them.' },
    { name: 'Construct-Aware', line: 'Every framework, even my identity, is a useful story.' },
    { name: 'Unitive', line: 'The line between me and life gets thin.' }
  ];

  const loop = [
    'You want something', 'You see the world through it', 'You notice only what fits',
    'You act and get feedback', 'You repeat until automatic', 'It becomes "who I am"',
    'You defend who you are', 'That identity picks new goals', 'The loop tightens'
  ];

  const questions = {
    q1: 'What quiet, steady dissatisfaction have you learned to live with?',
    q2: 'Name three things you’ve complained about this past year but never changed.',
    q3: 'If someone only watched what you do, what would they think you actually want?',
    q4: 'What truth would be hard to admit to someone you deeply respect?',
    q5: 'Five years, nothing changes. Describe an ordinary Tuesday: waking up, your body, your first thought, the people, the workday, how you feel at 10pm.',
    q6: 'Ten years, still nothing changed. What did you miss? Which doors closed? Who stopped expecting things from you?',
    q7: 'At the end of your life: what did it cost? What did you never feel, try, or become?',
    q8: 'Who do you know who already lives that future? How does becoming them feel?',
    q9: 'Which identity would you have to give up, and what would it cost you socially?',
    q10: 'What’s the most embarrassing reason you haven’t changed yet?',
    q11: 'If your habits are protecting you, what are they protecting, and what does that cost?',
    q12: 'Forget practical. Three years from now, you changed. Describe an ordinary Tuesday.',
    q13: 'What would you need to believe for that life to feel natural?',
    q14: 'What would you do this week if you were already that person?',
    s1: 'After all this, what feels most true about why you’ve been stuck?',
    s2: 'What is the real enemy? Name a pattern or belief inside you, not people or circumstances.',
    s3: 'In one sentence: what you refuse to let your life become.',
    s4: 'In one sentence: what you’re building toward (it can change later).'
  };

  const prompts = [
    'What am I avoiding right now by doing this?',
    'If someone filmed my last two hours, what would they say I want?',
    'Am I moving toward the life I fear, or the life I want?',
    'What important thing am I pretending isn’t important?',
    'What did I do today to protect my image, not because I wanted to?',
    'When did I feel most alive today? When did I feel most flat?',
    'What would change if I stopped needing people to see me as {identity}?',
    'Where am I trading aliveness for safety?',
    'What’s the smallest version of who I’m becoming that I could be tomorrow?'
  ];

  const phases = [
    { name: 'Dissonance', line: 'You feel fed up. Something no longer fits.' },
    { name: 'Uncertainty', line: 'You don’t know what’s next, so you experiment.' },
    { name: 'Discovery', line: 'Things click, and progress comes fast.' }
  ];

  const credit = {
    text: 'Based on ideas from Dan Koe’s article “How to fix your entire life in 1 day.” This is an independent companion, written in its own words.',
    url: 'https://x.com/thedankoe/status/2010751592346030461'
  };

  const defaultTiles = ['drifting', 'tired', 'scrolling', 'someday', 'curious', 'focused', 'building', 'alive'];

  function placeholder(value, fallback) {
    const v = typeof value === 'string' ? value.trim() : '';
    return v || (fallback === undefined ? 'not written yet' : fallback);
  }

  return { levels, acts, stages, loop, questions, prompts, phases, credit, defaultTiles, placeholder };
})();
