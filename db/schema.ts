import { sqliteTable, integer, text, index } from "drizzle-orm/sqlite-core";

export const settings = sqliteTable("settings",{
  id: integer("id").primaryKey(),
  version: integer("version").notNull(),
  content: text("content").notNull(),
});

export const tickets = sqliteTable("tickets",{
  ref:text("ref").primaryKey(),
  token:text("token").notNull().unique(),
  kind:text("kind").notNull(),
  day:text("day").notNull(),
  slot:text("slot").notNull(),
  seats:integer("seats").notNull(),
  status:text("status").notNull(),
  name:text("name").notNull(),
  email:text("email").notNull(),
  note:text("note").notNull(),
  details:text("details").notNull(),
  total:integer("total").notNull(),
  created:integer("created").notNull(),
},(t)=> [index("by_slot").on(t.kind,t.day,t.slot,t.status), index("by_creation").on(t.created)]);
