import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({
  timestamps: true, // adds createdAt and updatedAt
})
export class RefreshToken extends Document {
  /**
   * Reference to the user who owns this refresh token.
   * Acts like a foreign key to the `User` collection.
   */
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  user: Types.ObjectId;

  /**
   * Securely stored hash of the refresh token (never store plaintext).
   * Used to validate incoming tokens during refresh requests.
   */
  @Prop({ required: true })
  hashedToken: string;

  /**
   * Expiration date for this token.
   * MongoDB automatically deletes expired tokens using a TTL index on this field.
   */
  @Prop({
    required: true,
    expires: 0,
    type: Date,
  })
  expiresAt: Date;

  /**
   * Indicates whether the token has been manually revoked (e.g. on logout).
   * Revoked tokens are considered invalid even if not expired.
   */
  @Prop({ default: false })
  revoked: boolean;
}

export const RefreshTokenSchema = SchemaFactory.createForClass(RefreshToken);

/**
 * Compound index for efficient lookup of tokens by user and hash.
 * Improves performance when validating or revoking tokens.
 */
RefreshTokenSchema.index({ user: 1, hashedToken: 1 });
