const assert = require("node:assert/strict")
const fs = require("node:fs/promises")
const os = require("node:os")
const path = require("node:path")
const test = require("node:test")
const Controller = require("../src/controller")
const { getProjectOptions } = require("../src/projectOptions")

test("the build uses the configured public origin and existing bucket", () => {
  const options = getProjectOptions({
    env: {
      AWS_REGION: "eu-west-1",
      AWS_S3_BUCKET: "templates-example",
      PROJECT_TEMPLATE_REPOSITORY_URL: "https://example.com",
      PROJECT_CATALOGUE_VERSION: "release-1",
    },
  })
  assert.equal(options.repositoryUrl, "https://example.com")
  assert.equal(options.bucket, "templates-example")
  assert.equal(options.catalogueVersion, "release-1")
})

test("the default publication origin is the regional S3 bucket", () => {
  const options = getProjectOptions({
    env: { AWS_S3_BUCKET: "templates-example" },
  })
  assert.equal(
    options.repositoryUrl,
    "https://templates-example.s3.eu-west-1.amazonaws.com"
  )
})

test("legacy discovery and manifest ignore native Project inputs", async (t) => {
  const rootPath = await fs.mkdtemp(
    path.join(os.tmpdir(), "legacy-template-review-")
  )
  t.after(() => fs.rm(rootPath, { recursive: true, force: true }))
  for (const type of ["app", "project"]) {
    const directory = path.join(rootPath, "templates", type, "example")
    await fs.mkdir(directory, { recursive: true })
    await fs.writeFile(
      path.join(directory, "definition.json"),
      JSON.stringify({ name: type })
    )
  }
  const controller = new Controller()
  controller.rootPath = rootPath
  controller.discoverTemplates().buildManifest()
  await controller.worker.promise
  const manifest = JSON.parse(
    await fs.readFile(path.join(rootPath, "dist", "manifest.json"), "utf8")
  )
  assert.equal(controller.templates.length, 1)
  assert.deepEqual(Object.keys(manifest.templates), [
    "app",
    "qa",
    "screen",
    "component",
  ])
  assert.equal(manifest.templates.app.app.key, "app/example")
})
