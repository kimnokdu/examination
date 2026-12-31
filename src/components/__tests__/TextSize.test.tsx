import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import TextSize from '../TextSize';
import { TEXT_SIZE_KEY, applyTextSize, loadTextSize } from '../../lib/textSize';

const root = document.documentElement;
beforeEach(() => { localStorage.clear(); root.style.fontSize = ''; });
afterEach(cleanup);
const open = () => { render(<TextSize />); fireEvent.click(screen.getByRole('button', { name: '글자 크기' })); };
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

it('늘리고 줄이며, 양 끝에서 멈춘다', () => {
  open();
  press('글자 크게');
  expect(root.style.fontSize).toBe('115%');
  press('글자 크게'); press('글자 크게'); press('글자 크게');
  expect(root.style.fontSize).toBe('130%');
  expect(screen.getByText('아주 크게')).toBeTruthy();
  for (let i = 0; i < 5; i++) press('글자 작게');
  expect(root.style.fontSize).toBe('90%');
});

it('고른 크기를 기억하고, 보통이면 기기의 크기를 따른다', () => {
  open();
  press('글자 크게');
  expect(loadTextSize(localStorage)).toBe(2);
  root.style.fontSize = '';
  applyTextSize(loadTextSize(localStorage));
  expect(root.style.fontSize).toBe('115%');
  press('글자 작게');
  expect(root.style.fontSize).toBe('');
});

it('모르는 값이나 저장소가 없으면 보통이다', () => {
  localStorage.setItem(TEXT_SIZE_KEY, '99');
  expect(loadTextSize(localStorage)).toBe(1);
  expect(loadTextSize(null)).toBe(1);
});

it('바깥을 누르거나 Esc 를 누르면 닫힌다', () => {
  open();
  fireEvent.pointerDown(document.body);
  expect(screen.queryByRole('group')).toBeNull();
  press('글자 크기');
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('group')).toBeNull();
});
