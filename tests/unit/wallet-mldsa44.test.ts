import "@aptos-labs/wallet-adapter-react";
import {
  Account,
  AccountAuthenticator,
  AccountAuthenticatorSingleKey,
  AnyPublicKey,
  AnySignature,
  Deserializer,
  Serializer,
  SigningSchemeInput,
} from "@aptos-labs/ts-sdk";
import {describe, expect, it} from "vitest";

describe("wallet-adapter ML-DSA-44 registration", () => {
  it("registers ML-DSA-44 key generation and BCS deserialization via wallet-adapter-react", () => {
    const account = Account.generate({scheme: SigningSchemeInput.MlDsa44});
    const message = new TextEncoder().encode("aptos governance mldsa44 check");
    const signature = account.sign(message);

    expect(account.verifySignature({message, signature})).toBe(true);

    const pubKeySerializer = new Serializer();
    account.publicKey.serialize(pubKeySerializer);
    const deserializedPubKey = AnyPublicKey.deserialize(
      new Deserializer(pubKeySerializer.toUint8Array()),
    );
    expect(deserializedPubKey.toUint8Array()).toEqual(
      account.publicKey.toUint8Array(),
    );

    const sigSerializer = new Serializer();
    signature.serialize(sigSerializer);
    const deserializedSig = AnySignature.deserialize(
      new Deserializer(sigSerializer.toUint8Array()),
    );
    expect(deserializedSig.toUint8Array()).toEqual(signature.toUint8Array());

    const auth = new AccountAuthenticatorSingleKey(
      deserializedPubKey,
      deserializedSig,
    );
    const authSerializer = new Serializer();
    auth.serialize(authSerializer);
    const deserializedAuth = AccountAuthenticator.deserialize(
      new Deserializer(authSerializer.toUint8Array()),
    );
    expect(deserializedAuth.isSingleKey()).toBe(true);
  });
});
