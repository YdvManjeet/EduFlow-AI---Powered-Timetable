const getStorageKey = (entityName) => `mock_db_${entityName}`;

const getRecords = (entityName) => {
  const data = localStorage.getItem(getStorageKey(entityName));
  return data ? JSON.parse(data) : [];
};

const saveRecords = (entityName, records) => {
  localStorage.setItem(getStorageKey(entityName), JSON.stringify(records));
};

const generateId = () => Math.random().toString(36).substr(2, 9);

export class MockEntity {
  constructor(name) {
    this.name = name;
  }

  async list(order, limit) {
    let records = getRecords(this.name);
    if (order === '-created_date') {
      records = records.reverse();
    }
    if (limit) {
      records = records.slice(0, limit);
    }
    return records;
  }

  async create(data) {
    const records = getRecords(this.name);
    const newRecord = { ...data, id: data.id || generateId(), created_date: new Date().toISOString() };
    records.push(newRecord);
    saveRecords(this.name, records);
    return newRecord;
  }

  async update(id, data) {
    const records = getRecords(this.name);
    const index = records.findIndex(r => r.id === id);
    if (index !== -1) {
      records[index] = { ...records[index], ...data };
      saveRecords(this.name, records);
      return records[index];
    }
    throw new Error('Record not found');
  }

  async delete(id) {
    const records = getRecords(this.name);
    const newRecords = records.filter(r => r.id !== id);
    saveRecords(this.name, newRecords);
  }

  async get(id) {
    const records = getRecords(this.name);
    return records.find(r => r.id === id);
  }

  async filter(query) {
    const records = getRecords(this.name);
    return records.filter(record => {
      return Object.entries(query).every(([key, value]) => record[key] === value);
    });
  }

  async bulkCreate(dataArray) {
    const records = getRecords(this.name);
    const newRecords = dataArray.map(data => ({ ...data, id: data.id || generateId(), created_date: new Date().toISOString() }));
    saveRecords(this.name, [...records, ...newRecords]);
    return newRecords;
  }
}
