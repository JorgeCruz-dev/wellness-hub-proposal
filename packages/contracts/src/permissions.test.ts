import { can } from './permissions';

describe('can', () => {
  it('lets admins review and publish content', () => {
    expect(can('admin', 'content:review')).toBe(true);
    expect(can('admin', 'content:publish')).toBe(true);
  });
  it('keeps users to reading published content', () => {
    expect(can('user', 'content:read')).toBe(true);
    expect(can('user', 'content:review')).toBe(false);
    expect(can('user', 'content:publish')).toBe(false);
  });
});
