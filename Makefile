.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara193 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara193 demo

grafico:
	./bin/ara193 grafico assets/grafico.svg

serve:
	./bin/ara193 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara193 grafico /tmp/ara193-grafico-check.svg
	diff assets/grafico.svg /tmp/ara193-grafico-check.svg
	./bin/ara193 demo > /dev/null
	./bin/ara193 executar exemplo/programa.json > /dev/null

clean:
	rm -rf node_modules dist
