import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recordsCSV} from '../js/core/records-csv.js';
test('CSV escapes formulae and quotes, excludes notes',()=>{
  assert.equal(recordsCSV([{id:' =1',date:'a";',kind:'workout',notes:'private'}]), '\uFEFFid;date;kind\r\n"\' =1";"a"";";"workout"\r\n');
});