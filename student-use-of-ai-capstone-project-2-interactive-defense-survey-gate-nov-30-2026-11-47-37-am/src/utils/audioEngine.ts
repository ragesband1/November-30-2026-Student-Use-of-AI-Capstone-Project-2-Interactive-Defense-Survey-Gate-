import { GenderType } from '../types/thesis';

const MALE_NAMES = new Set([
  'ian', 'john', 'juan', 'jose', 'mark', 'michael', 'daniel', 'david', 'james', 'joshua',
  'johnpaul', 'jp', 'carl', 'karl', 'kevin', 'kenneth', 'bryan', 'brian', 'christian',
  'christopher', 'patrick', 'paolo', 'paulo', 'angelo', 'rafael', 'gabriel', 'miguel',
  'carlos', 'luis', 'pedro', 'marco', 'marcus', 'jayson', 'jason', 'justin', 'jerome',
  'jeremy', 'aaron', 'adrian', 'albert', 'alexander', 'alex', 'allen', 'alvin', 'andre',
  'andrew', 'anthony', 'anton', 'antonio', 'arnold', 'arthur', 'benjamin', 'bernard',
  'brandon', 'calvin', 'cedric', 'charles', 'clarence', 'clark', 'clyde', 'craig',
  'darius', 'darren', 'dennis', 'derek', 'dexter', 'dominic', 'donald', 'dylan',
  'edgar', 'edward', 'edwin', 'elijah', 'elmer', 'emmanuel', 'enrique', 'eric', 'erick',
  'ernest', 'ethan', 'eugene', 'evan', 'felix', 'ferdinand', 'francis', 'frank',
  'frederick', 'garry', 'gary', 'gavin', 'george', 'gerald', 'gerard', 'gilbert',
  'glenn', 'graham', 'gregory', 'harold', 'harry', 'hector', 'henry', 'herbert',
  'howard', 'hugo', 'isaac', 'ivan', 'jacob', 'jared', 'javier', 'jay', 'jeffrey',
  'jerald', 'jericho', 'jesse', 'joel', 'jonathan', 'jordan', 'jorge', 'joseph',
  'julian', 'julius', 'keith', 'ken', 'kendrick', 'kyle', 'lance', 'larry', 'lawrence',
  'leo', 'leonard', 'lester', 'liam', 'lloyd', 'lorenzo', 'lucas', 'luke', 'manuel',
  'marc', 'marcelo', 'mario', 'martin', 'marvin', 'matthew', 'maurice', 'melvin',
  'nathan', 'nathaniel', 'neil', 'nelson', 'nicholas', 'nico', 'noah', 'noel', 'norman',
  'oliver', 'omar', 'orlando', 'oscar', 'owen', 'paul', 'peter', 'philip', 'phillip',
  'ralph', 'ramon', 'randy', 'raymond', 'reynaldo', 'ricardo', 'richard', 'robert',
  'roberto', 'rodel', 'rodrigo', 'roger', 'rolando', 'roman', 'romeo', 'ronald',
  'roy', 'ruben', 'russell', 'ryan', 'salvador', 'samuel', 'scott', 'sean', 'sebastian',
  'sergio', 'seth', 'shane', 'simon', 'spencer', 'stanley', 'stephen', 'steven',
  'terence', 'theo', 'theodore', 'thomas', 'timothy', 'toby', 'tomas', 'tony',
  'travis', 'trevor', 'tristan', 'troy', 'tyler', 'victor', 'vincent', 'walter',
  'warren', 'wayne', 'wendell', 'wesley', 'william', 'wilson', 'xavier', 'zachary',
  'aldrin', 'aljon', 'arjay', 'cj', 'rj', 'dj', 'mj', 'ej', 'renz', 'renzo', 'vince',
  'jomar', 'jonel', 'junjun', 'bong', 'ramil', 'erwin', 'roel', 'noel', 'jeric',
]);

const FEMALE_NAMES = new Set([
  'maria', 'mary', 'ana', 'anna', 'anne', 'angela', 'angelica', 'angel', 'andrea',
  'ashley', 'beatrice', 'bianca', 'camille', 'carla', 'carmen', 'caroline', 'catherine',
  'cecilia', 'charlotte', 'chloe', 'christine', 'claire', 'clara', 'clarisse', 'colleen',
  'cristina', 'crystal', 'cynthia', 'danica', 'daniela', 'danielle', 'daphne', 'deborah',
  'denise', 'diana', 'diane', 'elaine', 'elena', 'elizabeth', 'ella', 'emily', 'emma',
  'erica', 'erika', 'esther', 'eunice', 'eva', 'evelyn', 'faith', 'fatima', 'fiona',
  'frances', 'gabrielle', 'gemma', 'grace', 'hannah', 'hazel', 'helen', 'irene',
  'isabel', 'isabella', 'jacqueline', 'jade', 'jane', 'janet', 'janice', 'jasmin',
  'jasmine', 'jean', 'jenny', 'jennifer', 'jessica', 'jillian', 'joan', 'joana',
  'joanna', 'jocelyn', 'josephine', 'joy', 'joyce', 'judith', 'julia', 'julie',
  'karen', 'karla', 'katherine', 'kathleen', 'katrina', 'kayla', 'kelly', 'kimberly',
  'kristel', 'kristen', 'kristine', 'kyla', 'lara', 'laura', 'lauren', 'leah',
  'lillian', 'linda', 'lisa', 'lorraine', 'louise', 'lucia', 'lucy', 'lydia', 'mae',
  'maggie', 'margaret', 'margarita', 'mariel', 'marisol', 'marites', 'marjorie',
  'martha', 'marygrace', 'maya', 'megan', 'melanie', 'melissa', 'mia', 'michelle',
  'monica', 'nadine', 'natalie', 'nicole', 'nina', 'olivia', 'pamela', 'patricia',
  'paula', 'pauline', 'pearl', 'penelope', 'precious', 'princess', 'rachel', 'raquel',
  'rebecca', 'regina', 'rhea', 'richelle', 'rose', 'roselyn', 'rosemarie', 'ruby',
  'ruth', 'sabrina', 'samantha', 'sandra', 'sara', 'sarah', 'shaina', 'sharon',
  'sheila', 'sheryl', 'sofia', 'sophia', 'stacy', 'stephanie', 'susan', 'tanya',
  'teresa', 'theresa', 'tiffany', 'tricia', 'trisha', 'valerie', 'vanessa', 'veronica',
  'victoria', 'wendy', 'yvonne', 'zoe', 'abigail', 'aileen', 'aiza', 'bea', 'carmela',
  'charlene', 'charmaine', 'cherie', 'cherry', 'czarina', 'dessiree', 'divine',
  'ellaine', 'ginalyn', 'glenda', 'honey', 'ivy', 'jamie', 'jonalyn', 'kaye',
  'khloe', 'krisha', 'kyline', 'lianne', 'liezel', 'lovely', 'maureen', 'mikaela',
  'myka', 'nikki', 'pia', 'queen', 'riza', 'rochelle', 'rosario', 'rowena', 'shiela',
]);

export interface GenderDetectionResult {
  gender: GenderType;
  confidence: 'high' | 'medium';
  reason: string;
}

export function detectGenderFromName(fullName: string): GenderDetectionResult {
  const cleaned = fullName
    .trim()
    .toLowerCase()
    .replace(/[^a-z\s-]/g, '');

  if (!cleaned) {
    return {
      gender: 'male',
      confidence: 'medium',
      reason: 'Awaiting respondent name input',
    };
  }

  const tokens = cleaned.split(/[\s-]+/).filter(Boolean);
  const firstName = tokens[0] || '';
  const secondName = tokens[1] || '';

  // Check explicit compound female/male markers first
  if (firstName === 'maria' || firstName === 'mary') {
    return {
      gender: 'female',
      confidence: 'high',
      reason: `Matched Filipino/Spanish feminine prefix "${firstName}"`,
    };
  }
  if (firstName === 'john' || firstName === 'mark' || firstName === 'jose' || firstName === 'juan') {
    if (secondName && FEMALE_NAMES.has(secondName)) {
      return {
        gender: 'female',
        confidence: 'medium',
        reason: `Matched compound name pattern "${firstName} ${secondName}"`,
      };
    }
    return {
      gender: 'male',
      confidence: 'high',
      reason: `Matched masculine given name "${firstName}"`,
    };
  }

  if (FEMALE_NAMES.has(firstName)) {
    return {
      gender: 'female',
      confidence: 'high',
      reason: `Matched feminine given name "${firstName}" in AI Detective lexicon`,
    };
  }

  if (MALE_NAMES.has(firstName)) {
    return {
      gender: 'male',
      confidence: 'high',
      reason: `Matched masculine given name "${firstName}" in AI Detective lexicon`,
    };
  }

  if (secondName && FEMALE_NAMES.has(secondName)) {
    return {
      gender: 'female',
      confidence: 'medium',
      reason: `Matched secondary feminine name "${secondName}"`,
    };
  }

  if (secondName && MALE_NAMES.has(secondName)) {
    return {
      gender: 'male',
      confidence: 'medium',
      reason: `Matched secondary masculine name "${secondName}"`,
    };
  }

  // Phonetic & suffix heuristics
  const femaleSuffixes = ['lyn', 'elle', 'anne', 'ette', 'ica', 'ina', 'isa', 'ita', 'marie', 'mae', 'jane', 'joy', 'rose', 'grace', 'a'];
  for (const suffix of femaleSuffixes) {
    if (firstName.length >= 4 && firstName.endsWith(suffix)) {
      return {
        gender: 'female',
        confidence: 'medium',
        reason: `Phonetic ending "-${suffix}" indicates feminine name configuration`,
      };
    }
  }

  const maleSuffixes = ['o', 'ito', 'el', 'on', 'er', 'ardo', 'iel', 'son', 'bert', 'rick', 'vin'];
  for (const suffix of maleSuffixes) {
    if (firstName.length >= 3 && firstName.endsWith(suffix)) {
      return {
        gender: 'male',
        confidence: 'medium',
        reason: `Phonetic ending "-${suffix}" indicates masculine name configuration`,
      };
    }
  }

  return {
    gender: 'male',
    confidence: 'medium',
    reason: 'Defaulted via name morphology profile (confirmable below)',
  };
}

class ThesisAudioEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private voiceEnabled = true;
  private musicPlaying = false;
  private musicNodes: {
    masterGain: GainNode;
    intervalId: number | null;
    oscillators: OscillatorNode[];
  } | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public setVoiceEnabled(enabled: boolean) {
    this.voiceEnabled = enabled;
    if (!enabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  /**
   * Synthesizes a dramatic Canon Ball Launch + Kinetic Shockwave + Neon Glow Resonate sound effect
   */
  public playCanonBallSound() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Sub-bass Cannon Thump
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = 'sine';
    thumpOsc.frequency.setValueAtTime(165, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(34, now + 0.42);

    thumpGain.gain.setValueAtTime(0.001, now);
    thumpGain.gain.linearRampToValueAtTime(0.65, now + 0.02);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

    thumpOsc.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thumpOsc.start(now);
    thumpOsc.stop(now + 0.7);

    // 2. Cannon Blast Noise Burst (Filtered)
    const bufferSize = Math.floor(ctx.sampleRate * 0.55);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.14));
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(950, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(160, now + 0.5);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.45, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseSource.start(now);

    // 3. Kinetic Projectile Whoosh + Neon 5s Glow Shimmer
    const shimmerOsc = ctx.createOscillator();
    const shimmerGain = ctx.createGain();
    shimmerOsc.type = 'triangle';
    shimmerOsc.frequency.setValueAtTime(220, now + 0.06);
    shimmerOsc.frequency.exponentialRampToValueAtTime(660, now + 0.45);
    shimmerOsc.frequency.exponentialRampToValueAtTime(440, now + 1.4);

    shimmerGain.gain.setValueAtTime(0.001, now + 0.05);
    shimmerGain.gain.linearRampToValueAtTime(0.14, now + 0.2);
    shimmerGain.gain.exponentialRampToValueAtTime(0.001, now + 1.55);

    shimmerOsc.connect(shimmerGain);
    shimmerGain.connect(ctx.destination);
    shimmerOsc.start(now + 0.05);
    shimmerOsc.stop(now + 1.6);
  }

  public playUnlockChime() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.001, now + idx * 0.09);
      gain.gain.linearRampToValueAtTime(0.16, now + idx * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.45);
    });
  }

  public playWarningTone() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [320, 240].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.18);
    });
  }

  public toggleAmbientMusic(): boolean {
    if (this.musicPlaying) {
      this.stopAmbientMusic();
      return false;
    }
    this.startAmbientMusic();
    return true;
  }

  public startAmbientMusic() {
    const ctx = this.ensureContext();
    if (!ctx || this.musicPlaying) return;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 1.2);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(680, ctx.currentTime);

    masterGain.connect(filter);
    filter.connect(ctx.destination);

    const chords = [
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
      [110.0, 164.81, 220.0, 293.66],  // Am11
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [146.83, 220.0, 261.63, 349.23], // Dm9
    ];
    let chordIdx = 0;

    const playChord = () => {
      if (!this.ctx || !this.musicNodes) return;
      const chord = chords[chordIdx % chords.length];
      chordIdx += 1;
      const t = this.ctx.currentTime;
      chord.forEach((freq) => {
        if (!this.ctx || !this.musicNodes) return;
        const osc = this.ctx.createOscillator();
        const voiceGain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        voiceGain.gain.setValueAtTime(0.001, t);
        voiceGain.gain.linearRampToValueAtTime(0.22, t + 1.4);
        voiceGain.gain.linearRampToValueAtTime(0.001, t + 4.4);

        osc.connect(voiceGain);
        voiceGain.connect(this.musicNodes.masterGain);
        osc.start(t);
        osc.stop(t + 4.5);
      });
    };

    const intervalId = window.setInterval(playChord, 4200);
    this.musicNodes = { masterGain, intervalId, oscillators: [] };
    this.musicPlaying = true;
    playChord();
  }

  public stopAmbientMusic() {
    if (!this.musicPlaying || !this.musicNodes) return;
    if (this.musicNodes.intervalId !== null) {
      window.clearInterval(this.musicNodes.intervalId);
    }
    if (this.ctx) {
      try {
        this.musicNodes.masterGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.4);
      } catch {
        // Ignore cleanup errors
      }
    }
    this.musicNodes = null;
    this.musicPlaying = false;
  }

  public speakAiPrompt(text: string, gender: GenderType) {
    if (!this.voiceEnabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();

      if (voices.length > 0) {
        const maleHints = ['male', 'david', 'mark', 'daniel', 'alex', 'george', 'james', 'guy', 'ryan', 'andrew'];
        const femaleHints = ['female', 'zira', 'samantha', 'victoria', 'karen', 'jenny', 'aria', 'ava', 'susan', 'hazel'];

        const targetHints = gender === 'male' ? maleHints : femaleHints;
        const matchedVoice = voices.find((v) => {
          const lower = v.name.toLowerCase();
          return v.lang.startsWith('en') && targetHints.some((hint) => lower.includes(hint));
        });

        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }
      }

      utterance.pitch = gender === 'male' ? 0.82 : 1.24;
      utterance.rate = gender === 'male' ? 0.96 : 1.02;
      utterance.volume = 0.95;

      window.speechSynthesis.speak(utterance);
    } catch {
      // Speech synthesis gracefully skipped if blocked
    }
  }
}

export const audioEngine = new ThesisAudioEngine();
