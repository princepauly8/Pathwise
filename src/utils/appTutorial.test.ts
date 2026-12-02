import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APP_TUTORIAL_QUICK_TASKS,
  APP_TUTORIAL_STEPS,
  filterTutorialQuickTasks,
  getTutorialStepIndexById,
  hasCompletedAppTutorial,
} from './appTutorial';

test('APP_TUTORIAL_STEPS defines 8 contiguous steps covering all core Pathwise workspaces', () => {
  assert.equal(APP_TUTORIAL_STEPS.length, 8);
  APP_TUTORIAL_STEPS.forEach((step, idx) => {
    assert.equal(step.stepNumber, idx + 1);
    assert.ok(step.title.length > 5);
    assert.ok(step.actionSteps.length === 3);
    assert.ok(step.proTip.length > 10);
  });

  const coveredViews = new Set<string>();
  for (const step of APP_TUTORIAL_STEPS) {
    coveredViews.add(step.workspaceView);
    if (step.secondaryView) {
      coveredViews.add(step.secondaryView.view);
    }
  }

  for (const requiredView of ['paths', 'study', 'revision', 'youtube', 'practice', 'planner', 'combine', 'tutor']) {
    assert.ok(coveredViews.has(requiredView), `Expected tutorial to cover workspace view: ${requiredView}`);
  }
});

test('filterTutorialQuickTasks finds relevant tasks by keyword, feature, or discount code', () => {
  assert.equal(filterTutorialQuickTasks('').length, APP_TUTORIAL_QUICK_TASKS.length);

  const pdfMatches = filterTutorialQuickTasks('pdf');
  assert.ok(pdfMatches.length >= 1);
  assert.equal(pdfMatches[0].workspaceView, 'study');

  const discountMatches = filterTutorialQuickTasks('PATHWISE');
  assert.ok(discountMatches.some((task) => task.id === 'task-discount-code' && task.answer.includes('₹150')));

  const spacedMatches = filterTutorialQuickTasks('1-4-7');
  assert.ok(spacedMatches.length >= 1);
  assert.equal(spacedMatches[0].workspaceView, 'revision');
});

test('getTutorialStepIndexById resolves valid IDs and falls back to 0 safely', () => {
  assert.equal(getTutorialStepIndexById('study-kit'), 2);
  assert.equal(getTutorialStepIndexById('buddy-ai-combine'), 7);
  assert.equal(getTutorialStepIndexById('non-existent'), 0);
  assert.equal(hasCompletedAppTutorial('test-student'), false);
});
