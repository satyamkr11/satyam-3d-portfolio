import { describe, expect, it } from 'vitest';
import { PROFILE_DATA } from '../milestone-one/src/content/profile';
import { readFileSync, readdirSync } from 'node:fs';

describe('public portfolio', () => {
  const profile = JSON.stringify(PROFILE_DATA);
  it('identifies the portfolio owner and public GitHub', () => {
    expect(PROFILE_DATA.identity.name).toBe('Satyam Kumar Singh');
    expect(PROFILE_DATA.identity.github).toBe('https://github.com/satyamkr11');
  });
  it('retains the verified benchmark numbers and repository links', () => {
    for (const label of ['0.8406', '1,412', '11,660.56', '12,292.68', '5.1%', 'Gold Contract Radar', 'gold-contract-radar', 'Thiranex_Task_4_Retail_Sales_Prediction']) {
      expect(profile).toContain(label);
    }
    expect(profile).toMatch(/no completed|zero completed|0 completed/i);
  });
  it('describes sports as reported and keeps teaching and education', () => {
    expect(profile).toMatch(/reported by Satyam/i);
    expect(profile).toMatch(/mathematics mentor/i);
    expect(profile).toMatch(/Artificial Intelligence and Machine Learning/i);
  });
  it('ships only the favicon and font notices in the static directory', () => {
    expect(readdirSync('public').sort()).toEqual(['favicon.svg', 'licenses']);
    expect(readdirSync('public/licenses').sort()).toEqual(['ibm-plex-mono-OFL.txt', 'manrope-OFL.txt']);
    expect(readFileSync('index.html', 'utf8')).not.toMatch(/\/assets\/images\//);
    expect(profile).not.toMatch(/mailto:|@gmail\.com|\/assets\/(certificates|resume|media)\//i);
  });
});
