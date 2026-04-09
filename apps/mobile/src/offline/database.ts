import { Database } from '@nozbe/watermelondb'
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite'
import { mySchema } from './schema'

const adapter = new SQLiteAdapter({
  schema: mySchema,
  // (You might want to pass dbName here or keep default)
  jsi: true, // Recommended for React Native
  onSetUpError: error => {
    // Database failed to load -- offer the user to reload the app or log out
    console.error("WatermelonDB failed to set up", error);
  }
})

export const database = new Database({
  adapter,
  modelClasses: [
    // Model classes would go here
  ],
})
