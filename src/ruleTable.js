const STORAGE_KEY = 'my_small_table_v1';

let table = loadTable();
let searchQuery = '';
let sortCol = 'id';
let sortAsc = true;

function createDefaultRows() {
  const rules1=[["clear-door","門清",3],["no-flower","無花",1],["flower","花",1],["flower-seat","花位",1],["flower-set","一台花",5],["flower-number-set","一台草",5],["all-8-flowers","八隻花",30], ["no-wind","無字",1]];
  const rules2 = [["no-wind-flower"," + 無字花",1], ["wind","碰出東南西北",1], ["wind-seat","正風",1],["wind-round","正圈",1],["dragon","碰出三元牌",2],["last-pung","對碰",1],["dokdok","獨獨",2],["halfdok","假獨 ", 1]];
  const rules3 = [["pure-type","清一色",80],["mix-1-type","混一色",60],["lack-1-type","缺一門",15],["all-wind-dragon","字一色",80],["7-types","七門齊",15],["5-types","五門齊",8],["ping-wu","平糊",5]];
  const rules4 = [["big-ping-wu","無字花大平糊",10],["pure-dragon","清龍",10],["hidden-dragon"," + 暗龍",5],["mix-dragon","雜龍",5],["4-in-two","四歸一",8],["4-in-three","四歸二",15],["4-in-four","四歸三",60]];
  const rules5 = [["pungpung_wu","對對糊",30],["kangkang_wu","簡簡糊",100],["2-hidden-pung","兩暗簡",5],["3-hidden-pung","三暗簡",15],["4-hidden-pung","四暗簡",70],["big-4-happiness","大四喜",80],["big-3-wind","大三風",30]];
  const rules6 = [["small-4-happiness","小四喜",60],["small-3-wind","小三風",15],["big-3-dragon","大三元",50],["small-3-dragon","小三元",30],["leku","嚦咕嚦咕",40],["16-bat-daap","十六不搭",40],["13-odds","十三么",100]];
  const rules7 = [["1-hidden-piece","半求人",15],["good-eye","將眼",1],["3-sister","三相逢",10],["2-sister","姊妹",3],["twin","般高",5],["3-twin","三般高",15],["3-brother","三兄弟",10],["2-brother","兄弟",3],["old-young","老少",3],["gong","槓",1]];
  const rules8 = [["all19p","清么",80],["half19p","混么",30],["all19","全帶么",30],["half19","全帶混么 ",15],["no19","斷么",5],['chicken_wu',"雞胡",10],['4-twin',"四般高",30],['4-same-seq',"四同順",20],['5-same-seq',"五同順",40]];
  const defaultRules = [...rules1, ...rules2, ...rules3, ...rules4, ...rules5, ...rules6, ...rules7, ... rules8];
  
  return Array.from({ length: defaultRules.length }, (_, i) => ({
    id: i + 1,
    name: defaultRules[i][0],
    chi_name: defaultRules[i][1],
    score: defaultRules[i][2]
  }));
}

function loadTable() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial = createDefaultRows();
    saveTable(initial);
    return initial;
  }
  return JSON.parse(raw);
}

function saveTable(rows) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
}

function getVisibleRows() {
  const q = searchQuery.trim().toLowerCase();

  const filtered = q
    ? table.filter((r) =>
        String(r.id).includes(q) ||
        r.name.toLowerCase().includes(q) ||  
        r.chi_name.includes(q) ||        
        String(r.score).includes(q)
      )
    : [...table];

  filtered.sort((a, b) => {
    const valA = a[sortCol];
    const valB = b[sortCol];
    const cmp = typeof valA === 'number'
      ? valA - valB
      : String(valA).localeCompare(String(valB), undefined, { numeric: true });
    return sortAsc ? cmp : -cmp;
  });

  return filtered;
}

function makeEditableCell(td, row, field, type = 'text') {
  td.classList.add('editable');
  td.title = 'Click to edit';

  td.addEventListener('click', () => {
    if (td.querySelector('input')) return;

    const input = document.createElement('input');
    input.type = type;
    input.value = row[field];

    td.replaceChildren(input);
    input.focus();
    input.select();

    let committed = false;

    const commit = () => {
      if (committed) return;
      committed = true;

      const rawVal = input.value.trim();
      if (type === 'number') {
        const parsed = Number(rawVal);
        if (rawVal !== '' && !Number.isNaN(parsed)) {
          row[field] = parsed;
          saveTable(table);
        }
      } else if (rawVal !== '') {
        row[field] = rawVal;
        saveTable(table);
      }
      render();
    };

    const cancel = () => {
      if (committed) return;
      committed = true;
      render();
    };

    input.addEventListener('blur', commit);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') commit();
      if (e.key === 'Escape') cancel();
    });
  });
}

function render() {
  const rows = getVisibleRows();
  const tbody = document.getElementById('tbody');

  document.querySelectorAll('th[data-col]').forEach((th) => {
    const col = th.dataset.col;
    const label = col.charAt(0).toUpperCase() + col.slice(1);
    th.textContent = col === sortCol ? `${label} ${sortAsc ? '▲' : '▼'}` : label;
  });

  tbody.replaceChildren(
    ...rows.map((row) => {
      const tr = document.createElement('tr');

      const tdId = document.createElement('td');
      tdId.textContent = row.id;

      const tdName = document.createElement('td');
      tdName.textContent = row.name;
      //makeEditableCell(tdName, row, 'name', 'text');

      const tdNameC = document.createElement('td');
      tdNameC.textContent = row.chi_name;
      //makeEditableCell(tdNameC, row, 'chi_name', 'text');

      const tdScore = document.createElement('td');
      tdScore.textContent = row.score;
      makeEditableCell(tdScore, row, 'score', 'number');

      const tdAction = document.createElement('td');
      const delBtn = document.createElement('button');
      delBtn.textContent = 'Delete';
      delBtn.onclick = () => {
        table = table.filter((r) => r.id !== row.id);
        saveTable(table);
        render();
      };
      tdAction.appendChild(delBtn);

      tr.append(tdId, tdName, tdNameC, tdScore, tdAction);
      return tr;
    })
  );

  document.getElementById('metaCount').textContent =
    `Showing ${rows.length} of ${table.length} records (click Score to edit)`;
}

function escapeCsvField(value) {
  const str = String(value ?? '');
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsv(rows) {
  const header = 'id,name,score';
  const lines = rows.map((r) =>
    [escapeCsvField(r.id), escapeCsvField(r.name), escapeCsvField(r.chi_name), escapeCsvField(r.score)].join(',')
  );
  return [header, ...lines].join('\r\n');
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  const clean = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
}

document.getElementById('search').addEventListener('input', (e) => {
  searchQuery = e.target.value;
  render();
});

document.querySelectorAll('th[data-col]').forEach((th) => {
  th.addEventListener('click', () => {
    const col = th.dataset.col;
    if (sortCol === col) {
      sortAsc = !sortAsc;
    } else {
      sortCol = col;
      sortAsc = true;
    }
    render();
  });
});

document.getElementById('addBtn').addEventListener('click', () => {
  const nameInput = document.getElementById('newName');
  const nameCInput = document.getElementById('newNameC');
  const scoreInput = document.getElementById('newScore');
  const name = nameInput.value.trim();
  const nameC = nameCInput.value.trim();
  const score = Number(scoreInput.value);

  if (!name || scoreInput.value === '') return;

  const nextId = table.length ? Math.max(...table.map((r) => r.id)) + 1 : 1;
  table.push({ id: nextId, name, nameC, score });
  saveTable(table);

  nameInput.value = '';
  nameCInput.value = '';
  scoreInput.value = '';
  render();
});

document.getElementById('resetBtn').addEventListener('click', () => {
  table = createDefaultRows();
  saveTable(table);
  render();
});

document.getElementById('exportBtn').addEventListener('click', () => {
  const csvContent = '\uFEFF' + toCsv(table);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `table-backup-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
});

const importFileInput = document.getElementById('importFile');

document.getElementById('importBtn').addEventListener('click', () => {
  importFileInput.click();
});

importFileInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  try {
    const text = await file.text();
    const parsedRows = parseCsv(text);

    if (parsedRows.length === 0) {
      throw new Error('CSV file is empty.');
    }

    const firstRow = parsedRows[0].map((c) => c.trim().toLowerCase());
    const hasHeader = firstRow[0] === 'id' && firstRow[1] === 'name';
    const dataRows = hasHeader ? parsedRows.slice(1) : parsedRows;

    if (dataRows.length === 0) {
      throw new Error('CSV contains no data rows.');
    }

    table = dataRows.map((cols, idx) => {
      const rawId = cols[0]?.trim() ?? '';
      const idNum = Number(rawId);
      const nameStr = (cols[1] ?? '').trim();
      const nameCStr = (cols[2] ?? '').trim();
      const rawScore = cols[3]?.trim() ?? '';
      const scoreNum = Number(rawScore);

      return {
        id: rawId !== '' && Number.isFinite(idNum) ? idNum : idx + 1,
        name: nameStr || `Record ${idx + 1}`,
        chi_name: nameCStr || `Record ${idx + 1}`,
        score: rawScore !== '' && Number.isFinite(scoreNum) ? scoreNum : 0
      };
    });

    saveTable(table);
    render();
  } catch (err) {
    alert(`CSV import failed: ${err.message}`);
  } finally {
    importFileInput.value = '';
  }
});

render();
