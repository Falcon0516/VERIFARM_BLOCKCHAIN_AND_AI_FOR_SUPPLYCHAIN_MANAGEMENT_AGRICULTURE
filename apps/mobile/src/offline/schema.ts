import { appSchema, tableSchema } from '@nozbe/watermelondb'

export const mySchema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'harvest_tokens',
      columns: [
        { name: 'token_id', type: 'string', isIndexed: true },
        { name: 'farmer_id', type: 'string' },
        { name: 'crop', type: 'string' },
        { name: 'declared_qty', type: 'number' },
        { name: 'status', type: 'string' },
      ]
    }),
    tableSchema({
      name: 'sync_queue',
      columns: [
        { name: 'endpoint', type: 'string' },
        { name: 'method', type: 'string' },
        { name: 'payload', type: 'string' }, // JSON stringified
        { name: 'created_at', type: 'number' },
      ]
    }),
  ]
})
