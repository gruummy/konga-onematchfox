# default build target
all::

all:: build
.PHONY: all

include .make_config

.PHONY: build
build:

	# build image
	docker build $(DOCKER_BUILD_ARGS) --rm \
		--tag $(IMAGE_TAG) \
		--tag $(IMAGE_TAG_MAJOR) \
		--tag $(IMAGE_TAG_MAJOR_MINOR) \
		--tag $(IMAGE_TAG_LATEST) \
		--label "build.git-sha=$(GIT_SHA)" \
		--label "build.git-date=$(GIT_DATE)" \
		--file Dockerfile \
		.

.PHONY: publish
publish: build

	docker login -u $(DOCKER_USERNAME)

	docker push $(IMAGE_TAG)
	docker push $(IMAGE_TAG_MAJOR)
	docker push $(IMAGE_TAG_MAJOR_MINOR)
	docker push $(IMAGE_TAG_LATEST)

clean:

	docker-compose down --remove-orphans --volumes

	docker system prune --force

	rm -rf .tmp
	rm -rf node_modules
	rm -rf kongadata
	rm -rf assets/bower_components

	