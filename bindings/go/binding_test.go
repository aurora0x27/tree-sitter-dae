package tree_sitter_dae_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_dae "github.com/aurora0x27/tree-sitter-dae/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_dae.Language())
	if language == nil {
		t.Errorf("Error loading Dae grammar")
	}
}
