import type { Model } from "mongoose";

import { mail_account_model } from "./mail-account";
import { mail_model } from "./mail";

type TMgModel<T> = Pick<
  Model<T>,
  | "find"
  | "findOne"
  | "findById"
  | "updateOne"
  | "updateMany"
  | "findOneAndUpdate"
  | "deleteOne"
  | "deleteMany"
  | "countDocuments"
  | "insertMany"
> & {
  insert: Model<T>["create"];
  findWithProjection: Model<T>["find"];
  findOneWithProjection: Model<T>["findOne"];
};

const wrap_model = <T>(model: Model<T>): TMgModel<T> => ({
  insert: model.create.bind(model),
  insertMany: model.insertMany.bind(model),
  find: model.find.bind(model),
  findOne: model.findOne.bind(model),
  findById: model.findById.bind(model),
  updateOne: model.updateOne.bind(model),
  updateMany: model.updateMany.bind(model),
  findOneAndUpdate: model.findOneAndUpdate.bind(model),
  deleteOne: model.deleteOne.bind(model),
  deleteMany: model.deleteMany.bind(model),
  countDocuments: model.countDocuments.bind(model),
  findWithProjection: model.find.bind(model),
  findOneWithProjection: model.findOne.bind(model),
});

export const mg = {
  mail: wrap_model(mail_model),
  mail_account: wrap_model(mail_account_model),
};
