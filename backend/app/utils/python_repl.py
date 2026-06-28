import ast
import io
import contextlib
import sys
import traceback

class SecurityError(Exception):
    pass

SAFE_MODULES = {"math", "random", "json", "datetime", "numpy", "pandas"}

BLACKLISTED_ATTRS = {
    "__class__",
    "__mro__",
    "__subclasses__",
    "__dict__",
    "__globals__",
    "__code__",
    "__closure__",
    "__func__",
    "__self__",
    "__init__",
    "__import__",
    "__builtins__",
    "func_globals",
    "func_code",
    "func_closure",
}

BLACKLISTED_NAMES = {
    "__builtins__",
    "__import__",
    "eval",
    "exec",
    "compile",
    "open",
    "globals",
    "locals",
    "getattr",
    "setattr",
    "delattr",
    "breakpoint",
}

class SecurityVisitor(ast.NodeVisitor):
    def visit_Import(self, node):
        for alias in node.names:
            root_name = alias.name.split('.')[0]
            if root_name not in SAFE_MODULES:
                raise SecurityError(f"Import of module '{alias.name}' is not allowed.")
        self.generic_visit(node)

    def visit_ImportFrom(self, node):
        if not node.module:
            raise SecurityError("Relative imports are not allowed.")
        root_name = node.module.split('.')[0]
        if root_name not in SAFE_MODULES:
            raise SecurityError(f"Import from module '{node.module}' is not allowed.")
        self.generic_visit(node)

    def visit_Attribute(self, node):
        if node.attr.startswith('_') or node.attr in BLACKLISTED_ATTRS:
            raise SecurityError(f"Access to attribute '{node.attr}' is blocked.")
        self.generic_visit(node)

    def visit_Name(self, node):
        if node.id.startswith('_') or node.id in BLACKLISTED_NAMES:
            raise SecurityError(f"Access to name '{node.id}' is blocked.")
        self.generic_visit(node)

def safe_import(name, globals=None, locals=None, fromlist=(), level=0):
    root_name = name.split('.')[0]
    if root_name in SAFE_MODULES:
        return __import__(name, globals, locals, fromlist, level)
    raise SecurityError(f"Import of module '{name}' is blocked.")

SAFE_BUILTINS = {
    'abs': abs,
    'all': all,
    'any': any,
    'bin': bin,
    'bool': bool,
    'bytearray': bytearray,
    'bytes': bytes,
    'chr': chr,
    'complex': complex,
    'dict': dict,
    'divmod': divmod,
    'enumerate': enumerate,
    'filter': filter,
    'float': float,
    'format': format,
    'frozenset': frozenset,
    'hash': hash,
    'hex': hex,
    'int': int,
    'isinstance': isinstance,
    'issubclass': issubclass,
    'iter': iter,
    'len': len,
    'list': list,
    'map': map,
    'max': max,
    'min': min,
    'next': next,
    'object': object,
    'oct': oct,
    'ord': ord,
    'pow': pow,
    'print': print,
    'range': range,
    'repr': repr,
    'reversed': reversed,
    'round': round,
    'set': set,
    'slice': slice,
    'sorted': sorted,
    'str': str,
    'sum': sum,
    'tuple': tuple,
    'type': type,
    'zip': zip,
    'None': None,
    'True': True,
    'False': False,
    '__import__': safe_import,
}

def execute_python_code(code: str) -> str:
    """
    Executes Python code in a secure sandboxed environment and returns the stdout/stderr output.
    """
    stdout_capture = io.StringIO()
    env = {
        '__builtins__': SAFE_BUILTINS
    }
    
    try:
        # Parse and validate AST
        tree = ast.parse(code)
        visitor = SecurityVisitor()
        visitor.visit(tree)
        
        with contextlib.redirect_stdout(stdout_capture), contextlib.redirect_stderr(stdout_capture):
            if len(tree.body) > 0:
                last_node = tree.body[-1]
                if isinstance(last_node, ast.Expr):
                    exec_code = ast.Module(body=tree.body[:-1], type_ignores=[])
                    exec(compile(exec_code, '<string>', 'exec'), env)
                    
                    eval_code = ast.Expression(body=last_node.value)
                    result = eval(compile(eval_code, '<string>', 'eval'), env)
                    if result is not None:
                        print(result)
                else:
                    exec(compile(tree, '<string>', 'exec'), env)
            
        output = stdout_capture.getvalue()
        if not output:
            output = "[Executed successfully with no output]"
        return output
    except Exception as e:
        exc_info = sys.exc_info()
        tb_str = "".join(traceback.format_exception(*exc_info))
        return f"[Execution Error]\n{tb_str}"
