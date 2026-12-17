import { LEVELS } from './levels.js';

export function applyShot(state) {
    if (state.shot === 1) {
        state.mode = 'cover';
        state.levelIdx = 0;
    } else if (state.shot === 2) {
        state.mode = 'playing';
        state.levelIdx = 1;
        state.totalTime = 100;
        state.time = 75;
        state.score = 340;
        const level = LEVELS[1];
        state.found = new Set(level.diffs.slice(0, 3).map(d => d.id));
        state.streak = 3;
    } else if (state.shot === 3) {
        state.mode = 'playing';
        state.levelIdx = 2;
        state.totalTime = 60;
        state.time = 45;
        state.score = 500;
        const level = LEVELS[2];
        state.found = new Set(level.diffs.slice(0, 4).map(d => d.id));
        state.hint.active = true;
        state.hint.id = level.diffs[4].id;
        state.hint.time = 2;
    } else if (state.shot === 4) {
        state.mode = 'win';
        state.levelIdx = 2;
        state.score = 1250;
        state.stars = 3;
        state.totalTime = 30;
        state.time = 19;
        const level = LEVELS[2];
        state.found = new Set(level.diffs.map(d => d.id));
    }
}
