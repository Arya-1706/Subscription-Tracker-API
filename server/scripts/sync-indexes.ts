/* eslint-disable no-console */

import mongoose from 'mongoose';
import { connectDB } from '../src/db/connect';
import { User } from '../src/modules/users/user.model';
import { Subscription } from '../src/modules/subscriptions/subscription.model';

connectDB()
  .then(() => Promise.all([User.syncIndexes(), Subscription.syncIndexes()]))
  .then(() => console.log('Indexes are in sync'))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());