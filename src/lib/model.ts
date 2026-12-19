import mongoose, { type Model, type Schema } from "mongoose";

/**
 * Registers a Mongoose model once per process.
 *
 * In development the dev server re-runs a model file whenever it changes, but
 * Mongoose keeps the model compiled from the first run, so schema edits (a new
 * field, a field that is no longer required) would be ignored until a restart.
 * Re-registering on each run keeps the model in step with the code.
 */
export function defineModel<T>(name: string, schema: Schema<T>): Model<T> {
  if (process.env.NODE_ENV !== "production" && mongoose.models[name]) {
    mongoose.deleteModel(name);
  }
  return (mongoose.models[name] as Model<T> | undefined) ?? mongoose.model<T>(name, schema);
}
