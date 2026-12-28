// Tiêu chí: docs/specs/one-room-per-person.md
import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

const SEN = 1;
const TRUC = 2;

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

const holdSen = async (date) => {
  assert.equal((await app.book({roomId: SEN, date, title: 'Đang giữ'})).status, 201);
};
const countOn = async (date) => (await app.listBookings()).filter((item) => item.date === date).length;

test('C1: một người đặt phòng khác chồng giờ bị từ chối, không lưu gì', async () => {
  await holdSen('2099-08-03');
  const response = await app.book({roomId: TRUC, date: '2099-08-03', startTime: '09:30', endTime: '10:30'});
  assert.equal(response.status, 409);
  assert.equal(await countOn('2099-08-03'), 1);
});

test('C2: mọi kiểu chồng giờ đều bị từ chối', async () => {
  await holdSen('2099-08-04');
  const overlaps = [['09:00', '10:00'], ['08:30', '09:30'], ['09:15', '09:45'], ['08:00', '11:00']];
  for (const [startTime, endTime] of overlaps) {
    const response = await app.book({roomId: TRUC, date: '2099-08-04', startTime, endTime});
    assert.equal(response.status, 409, `${startTime}–${endTime} phải bị từ chối`);
  }
});

test('C3: câu báo lỗi nói rõ người đặt đã có lịch, khác lỗi phòng đã có người đặt', async () => {
  await holdSen('2099-08-05');
  const personClash = await app.book({roomId: TRUC, date: '2099-08-05', startTime: '09:30', endTime: '10:30'});
  const roomClash = await app.book({roomId: SEN, owner: 'Hà', date: '2099-08-05', startTime: '09:30', endTime: '10:30'});
  assert.equal(personClash.body.reason, 'person');
  assert.match(personClash.body.error, /Bạn đã có lịch/);
  assert.match(personClash.body.error, /Phòng Sen/);
  assert.match(personClash.body.error, /09:00–10:00/);
  assert.equal(roomClash.body.reason, 'room');
  assert.equal(roomClash.body.error, 'Phòng đã có người đặt trong giờ này');
});

test('C4: lịch liền kề trước và sau ở phòng khác được nhận', async () => {
  await holdSen('2099-08-06');
  assert.equal((await app.book({roomId: TRUC, date: '2099-08-06', startTime: '10:00', endTime: '11:00'})).status, 201);
  assert.equal((await app.book({roomId: TRUC, date: '2099-08-06', startTime: '08:00', endTime: '09:00'})).status, 201);
});

test('C5: lịch đã hủy không tính', async () => {
  await holdSen('2099-08-07');
  const held = (await app.listBookings()).find((item) => item.date === '2099-08-07');
  assert.equal((await app.api(`/api/bookings/${held.id}/cancel`, 'PATCH', {scope: 'single'})).status, 200);
  assert.equal((await app.book({roomId: TRUC, date: '2099-08-07'})).status, 201);
});

test('C6: người khác vẫn đặt được phòng khác cùng giờ', async () => {
  await holdSen('2099-08-10');
  assert.equal((await app.book({roomId: TRUC, owner: 'Hà', date: '2099-08-10'})).status, 201);
});

test('C7: cùng giờ nhưng khác ngày được nhận', async () => {
  await holdSen('2099-08-11');
  assert.equal((await app.book({roomId: TRUC, date: '2099-08-12'})).status, 201);
});

test('C8, C9: đặt lặp vướng một tuần thì báo lý do, chưa lưu; chọn bỏ qua thì chỉ tạo tuần trống', async () => {
  await holdSen('2099-09-14');
  const series = {roomId: TRUC, title: 'Chuỗi C8', date: '2099-09-07', repeatWeekly: true, weeks: 3};
  const saved = async () => (await app.listBookings()).filter((item) => item.title === 'Chuỗi C8').map((item) => item.date);

  const first = await app.book(series);
  assert.equal(first.status, 409);
  assert.equal(first.body.partialConflict, true);
  assert.deepEqual(first.body.conflictDates, ['2099-09-14']);
  assert.equal(first.body.conflicts[0].reason, 'person');
  assert.match(first.body.conflicts[0].message, /Bạn đã có lịch.*Phòng Sen/);
  assert.deepEqual(await saved(), []);

  const second = await app.book({...series, skipConflicts: true});
  assert.equal(second.status, 201);
  assert.deepEqual(second.body.dates, ['2099-09-07', '2099-09-21']);
  assert.deepEqual(await saved(), ['2099-09-07', '2099-09-21']);
});

test('C10: đặt lặp mà tuần nào người đặt cũng bận thì từ chối, nói rõ lý do', async () => {
  assert.equal((await app.book({roomId: SEN, date: '2099-10-05', repeatWeekly: true, weeks: 2})).status, 201);
  const response = await app.book({
    roomId: TRUC, title: 'Chuỗi C10', date: '2099-10-05', repeatWeekly: true, weeks: 2, skipConflicts: true,
  });
  assert.equal(response.status, 409);
  assert.match(response.body.error, /bạn đã có lịch/i);
  assert.equal((await app.listBookings()).filter((item) => item.title === 'Chuỗi C10').length, 0);
});

test('C11: vướng cả phòng lẫn người thì báo lỗi phòng trước', async () => {
  await holdSen('2099-11-02');
  const response = await app.book({roomId: SEN, date: '2099-11-02', startTime: '09:30', endTime: '10:30'});
  assert.equal(response.status, 409);
  assert.equal(response.body.reason, 'room');
  assert.equal(response.body.error, 'Phòng đã có người đặt trong giờ này');
});

test('C12: đặt lặp mà mọi tuần chỉ vướng do phòng thì giữ câu báo cũ, không đổ cho người đặt', async () => {
  assert.equal((await app.book({roomId: SEN, owner: 'Hà', date: '2099-11-09', repeatWeekly: true, weeks: 2})).status, 201);
  const response = await app.book({roomId: SEN, date: '2099-11-09', repeatWeekly: true, weeks: 2});
  assert.equal(response.status, 409);
  assert.equal(response.body.error, 'Tất cả các tuần được chọn đều đã có lịch đặt');
});
