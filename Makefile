AWI_UI_PATH=../awi-ui
V2_TS_OUT ?= ts/networking/v2

.PHONY: all
all: generate mocks

.PHONY: generate
generate:
	rm -f pb/*.go js/*.js ts/*.ts
	protoc --proto_path=proto \
	 \
 	 --go_out=pb/ --go_opt=paths=source_relative --golang-deepcopy_out=:pb/ \
	 --go-grpc_out=pb/ --go-grpc_opt=paths=source_relative \
	 \
	 --plugin="node_modules/.bin/protoc-gen-ts_proto" --ts_proto_out=ts \
	 --ts_proto_opt=env=browser,outputServices=nice-grpc,outputServices=generic-definitions,outputJsonMethods=false,useExactTypes=false,esModuleInterop=true \
	 \
	 --js_out=import_style=commonjs:js --grpc-web_out=import_style=commonjs,mode=grpcwebtext:js \
	 proto/*.proto
	@if [ -d "$(AWI_UI_PATH)" ]; then \
		@echo "Copying generated files to awi-ui directory..."; \
		rm -rf ${AWI_UI_PATH}/src/_proto/grpc-service/ts/*; \
		cp -r ts/* ${AWI_UI_PATH}/src/_proto/grpc-service/ts/; \
	fi

.PHONY: generate-v2
generate-v2: generate-v2-ts
	@tools_dir=$$(mktemp -d) && trap 'rm -rf "$$tools_dir"' EXIT && \
	 GOBIN="$$tools_dir" go install google.golang.org/protobuf/cmd/protoc-gen-go@v1.31.0 && \
	 GOBIN="$$tools_dir" go install google.golang.org/grpc/cmd/protoc-gen-go-grpc@v1.3.0 && \
	 if [ "$$(uname -s)" = Darwin ]; then codesign --force --sign - "$$tools_dir/protoc-gen-go" "$$tools_dir/protoc-gen-go-grpc"; fi && \
	 PATH="$$tools_dir:$$PATH" protoc --proto_path=proto \
	 --go_out=pb --go_opt=paths=source_relative \
	 --go-grpc_out=pb --go-grpc_opt=paths=source_relative \
	 proto/networking/v2/networking.proto

.PHONY: generate-v2-ts
generate-v2-ts:
	mkdir -p "$(V2_TS_OUT)"
	protoc --proto_path=proto/networking/v2 \
	 --plugin="node_modules/.bin/protoc-gen-ts_proto" --ts_proto_out="$(V2_TS_OUT)" \
	 --ts_proto_opt=env=browser,outputServices=nice-grpc,outputServices=generic-definitions,outputJsonMethods=false,useExactTypes=false,esModuleInterop=true,forceLong=string,oneof=unions \
	 proto/networking/v2/networking.proto

.PHONY: tools
tools:
	go install istio.io/tools/cmd/protoc-gen-golang-deepcopy@latest
	go install github.com/vektra/mockery/v2@v2.32.0
	npm install
	@echo "\033[1;33m\nInstall protoc-gen-grpc-web based on instructions from https://github.com/grpc/grpc-web#code-generator-plugin"

.PHONY: mocks
mocks:
	rm -rf mocks/*
	mockery --with-expecter --all
