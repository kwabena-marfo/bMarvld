import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";
import { defaultPackages, discountedPrice, discountRunning, type Package, type PackageDetails } from "@/data/packages";
import type { PackageInput } from "./schemas";

type PackageDoc = PackageDetails & { order: number; createdAt: Date; updatedAt: Date };

let seeded = false;

async function packagesCollection() {
  const db = await getDb();
  const collection = db.collection<PackageDoc>("packages");
  if (!seeded) {
    if ((await collection.estimatedDocumentCount()) === 0) {
      const now = new Date();
      await collection.insertMany(
        defaultPackages.map((p, order) => ({ ...p, order, createdAt: now, updatedAt: now }))
      );
    }
    seeded = true;
  }
  return collection;
}

// Priced as of today: while a discount runs, `price` is the discounted one.
const toPackage = (doc: PackageDoc & { _id: ObjectId }): Package => {
  const discountPercent = doc.discountPercent ?? null;
  const discountEndsOn = doc.discountEndsOn ?? null;
  return {
    id: doc._id.toString(),
    name: doc.name,
    price: discountPercent && discountRunning(doc) ? discountedPrice(doc.price, discountPercent) : doc.price,
    fullPrice: doc.price,
    discountPercent,
    discountEndsOn,
    depositPercent: doc.depositPercent,
    duration: doc.duration,
    features: doc.features,
    active: doc.active,
  };
};

// Everything, for the admin page; the site only shows active packages.
export async function listPackages({ activeOnly }: { activeOnly: boolean }) {
  const collection = await packagesCollection();
  const docs = await collection
    .find(activeOnly ? { active: true } : {})
    .sort({ order: 1, createdAt: 1 })
    .toArray();
  return docs.map(toPackage);
}

export async function findActivePackage(id: string) {
  return findPackage(id, { activeOnly: true });
}

// The admin can also book a package that's hidden from the site.
export async function findPackage(id: string, { activeOnly = false } = {}) {
  if (!ObjectId.isValid(id)) return null;
  const collection = await packagesCollection();
  const doc = await collection.findOne({ _id: new ObjectId(id), ...(activeOnly && { active: true }) });
  return doc ? toPackage(doc) : null;
}

export async function createPackage(input: PackageInput) {
  const collection = await packagesCollection();
  const last = await collection.find().sort({ order: -1 }).limit(1).next();
  const now = new Date();
  const doc = { ...input, order: (last?.order ?? -1) + 1, createdAt: now, updatedAt: now };
  const res = await collection.insertOne(doc);
  return toPackage({ ...doc, _id: res.insertedId });
}

export async function updatePackage(id: string, input: Partial<PackageInput>) {
  if (!ObjectId.isValid(id)) return null;
  const collection = await packagesCollection();
  const doc = await collection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { ...input, updatedAt: new Date() } },
    { returnDocument: "after" }
  );
  return doc ? toPackage(doc) : null;
}

// Bookings keep their own copy of the package name and price, so deleting a
// package never changes existing bookings.
export async function deletePackage(id: string) {
  if (!ObjectId.isValid(id)) return false;
  const collection = await packagesCollection();
  const res = await collection.deleteOne({ _id: new ObjectId(id) });
  return res.deletedCount === 1;
}

export async function reorderPackages(ids: string[]) {
  const collection = await packagesCollection();
  await collection.bulkWrite(
    ids.filter(ObjectId.isValid).map((id, order) => ({
      updateOne: { filter: { _id: new ObjectId(id) }, update: { $set: { order } } },
    }))
  );
}
