import { a } from "@aws-amplify/backend";

export const cdnSchema = {
    CdnAssetUploadResponse: a.customType({
        id: a.string().required(),
        cdnUrl: a.string().required(),
        uploadUrl: a.string(),
        uploadUrlExpiration: a.integer(),
        uploadUrlRequestMethod: a.enum(["PUT"]),
    }),
    createCdnImage: a
        .mutation()
        .arguments({
            entityId: a.string().required(),
            filename: a.string().required(),
        })
        .returns(a.ref("CdnAssetUploadResponse"))
        .authorization((allow) => [allow.publicApiKey(), allow.authenticated()])
        .handler(a.handler.custom({
            dataSource: "CdnHttpDataSource",
            entry: "../resolvers/create-cdn-image.js"
        }))
}
